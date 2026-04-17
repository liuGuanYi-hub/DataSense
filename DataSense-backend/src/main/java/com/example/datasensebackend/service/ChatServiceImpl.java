package com.example.datasensebackend.service;

import com.example.datasensebackend.model.DataSenseResponse;
import com.example.datasensebackend.util.SqlExtractor;
import com.example.datasensebackend.util.SqlValidator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * ChatService 实现 — 完整 NL2SQL 流程：
 * 1. 获取数据库 Schema
 * 2. 构建 Prompt（注入 Schema + 用户问题）
 * 3. 调用 AI 生成 SQL
 * 4. 提取并校验 SQL
 * 5. 执行查询
 * 6. 返回结构化结果
 */
@Service
public class ChatServiceImpl implements ChatService {

    private static final Logger log = LoggerFactory.getLogger(ChatServiceImpl.class);

    private final ChatClient chatClient;
    private final SchemaContextProvider schemaContextProvider;
    private final PromptBuilder promptBuilder;
    private final SqlExtractor sqlExtractor;
    private final SqlValidator sqlValidator;
    private final QueryExecutor queryExecutor;
    private final InsightGenerator insightGenerator;

    public ChatServiceImpl(ChatClient.Builder chatClientBuilder,
                           SchemaContextProvider schemaContextProvider,
                           PromptBuilder promptBuilder,
                           SqlExtractor sqlExtractor,
                           SqlValidator sqlValidator,
                           QueryExecutor queryExecutor,
                           InsightGenerator insightGenerator) {
        this.chatClient = chatClientBuilder.build();
        this.schemaContextProvider = schemaContextProvider;
        this.promptBuilder = promptBuilder;
        this.sqlExtractor = sqlExtractor;
        this.sqlValidator = sqlValidator;
        this.queryExecutor = queryExecutor;
        this.insightGenerator = insightGenerator;
    }

    @Override
    public DataSenseResponse chat(String message) {
        return chat(message, null);
    }

    @Override
    public DataSenseResponse chat(String message, String database) {
        // 边界处理
        if (message == null || message.isBlank()) {
            return DataSenseResponse.textOnly("请输入您的问题，我可以帮您分析数据库中的数据。");
        }

        try {
            // Step 1: 获取 Schema（支持指定数据库）
            String schema = schemaContextProvider.getSchema(database);
            String dbName = database != null ? database : schemaContextProvider.getDefaultDatabase();

            log.info("处理数据库 [{}] 的查询：{}", dbName, message);

            // Step 2: 构建 Prompt
            String prompt = promptBuilder.build(schema, message);

            // Step 3: 调用 AI
            String aiReply = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            log.info("AI 回复：{}", aiReply);

            // Step 4: 尝试提取 SQL
            Optional<String> sqlOpt = sqlExtractor.extract(aiReply);

            if (sqlOpt.isEmpty()) {
                // AI 没有生成 SQL，说明是纯文本回复
                return DataSenseResponse.textOnly(aiReply);
            }

            String sql = sqlOpt.get();

            // Step 5: 安全校验
            try {
                sqlValidator.validate(sql);
            } catch (SecurityException e) {
                log.warn("SQL 安全校验失败：{}", e.getMessage());
                return DataSenseResponse.textOnly("⚠️ 安全拦截：" + e.getMessage() + "\n\n我只能执行数据查询操作，无法修改数据。");
            }

            // Step 6: 执行查询（切换到指定数据库）
            List<Map<String, Object>> rawData = queryExecutor.execute(sql, dbName);

            // Step 7: 二次总结 — 生成数据洞察
            InsightGenerator.Insight insight = insightGenerator.generate(message, rawData);

            // Step 8: 返回结构化结果
            return DataSenseResponse.withData(insight.summary(), sql, rawData, insight.chartType());

        } catch (Exception e) {
            log.error("处理消息失败", e);
            return DataSenseResponse.textOnly("抱歉，处理您的问题时出错了：" + e.getMessage());
        }
    }
}
