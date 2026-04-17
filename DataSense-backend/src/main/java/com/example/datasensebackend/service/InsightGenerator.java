package com.example.datasensebackend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 数据洞察生成器 — 将查询结果再次喂给 AI，生成文字总结和图表建议
 */
@Component
public class InsightGenerator {

    private static final Logger log = LoggerFactory.getLogger(InsightGenerator.class);

    private final ChatClient chatClient;

    private static final String INSIGHT_PROMPT = """
            你是一个数据分析专家。请根据用户的问题和查询结果，完成以下两个任务：
            
            1. 用简洁的中文总结数据洞察（不超过3句话），放在【总结】标签后
            2. 建议最合适的图表类型，放在【图表类型】标签后。可选值：bar（柱状图）、line（折线图）、pie（饼图）、table（表格）
            
            选择图表的规则：
            - 有时间序列趋势 → line
            - 比较不同类别 → bar
            - 展示占比/份额 → pie
            - 其他情况或数据行 > 20 → table
            
            ## 用户问题
            %s
            
            ## 查询结果（JSON）
            %s
            
            请严格按照以下格式回复：
            【总结】你的分析总结
            【图表类型】bar/line/pie/table
            """;

    private static final Pattern SUMMARY_PATTERN =
            Pattern.compile("【总结】(.+?)(?=【|$)", Pattern.DOTALL);
    private static final Pattern CHART_TYPE_PATTERN =
            Pattern.compile("【图表类型】\\s*(bar|line|pie|table)", Pattern.CASE_INSENSITIVE);

    public InsightGenerator(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    /**
     * 生成数据洞察
     *
     * @param userQuery 用户原始问题
     * @param data      查询结果数据
     * @return 包含总结和图表建议的洞察
     */
    public Insight generate(String userQuery, List<Map<String, Object>> data) {
        try {
            String dataJson = data.toString();
            // 如果数据太长，截断以避免 token 溢出
            if (dataJson.length() > 3000) {
                dataJson = dataJson.substring(0, 3000) + "... (数据已截断)";
            }

            String prompt = INSIGHT_PROMPT.formatted(userQuery, dataJson);

            String aiReply = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            log.info("洞察回复: {}", aiReply);

            return parseInsight(aiReply);
        } catch (Exception e) {
            log.error("生成洞察失败", e);
            return new Insight("数据查询成功，共返回 " + data.size() + " 条记录。", "table");
        }
    }

    private Insight parseInsight(String aiReply) {
        String summary = aiReply; // 默认使用整个回复
        String chartType = "table"; // 默认表格

        Matcher summaryMatcher = SUMMARY_PATTERN.matcher(aiReply);
        if (summaryMatcher.find()) {
            summary = summaryMatcher.group(1).trim();
        }

        Matcher chartMatcher = CHART_TYPE_PATTERN.matcher(aiReply);
        if (chartMatcher.find()) {
            chartType = chartMatcher.group(1).trim().toLowerCase();
        }

        return new Insight(summary, chartType);
    }

    /**
     * 洞察结果记录
     */
    public record Insight(String summary, String chartType) {}
}
