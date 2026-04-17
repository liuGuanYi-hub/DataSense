package com.example.datasensebackend.service;

import com.example.datasensebackend.model.DataSenseResponse;
import com.example.datasensebackend.util.SqlExtractor;
import com.example.datasensebackend.util.SqlValidator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.ChatClient.CallResponseSpec;
import org.springframework.ai.chat.client.ChatClient.ChatClientRequestSpec;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * TDD: ChatService 单元测试
 * 覆盖完整 NL2SQL 流程
 */
@ExtendWith(MockitoExtension.class)
class ChatServiceTest {

    @Mock
    private ChatClient.Builder chatClientBuilder;
    @Mock
    private ChatClient chatClient;
    @Mock
    private ChatClientRequestSpec requestSpec;
    @Mock
    private CallResponseSpec callResponseSpec;
    @Mock
    private SchemaContextProvider schemaContextProvider;
    @Mock
    private PromptBuilder promptBuilder;
    @Mock
    private SqlExtractor sqlExtractor;
    @Mock
    private SqlValidator sqlValidator;
    @Mock
    private QueryExecutor queryExecutor;
    @Mock
    private InsightGenerator insightGenerator;

    private ChatService chatService;

    @BeforeEach
    void setUp() {
        when(chatClientBuilder.build()).thenReturn(chatClient);
        chatService = new ChatServiceImpl(chatClientBuilder, schemaContextProvider,
                promptBuilder, sqlExtractor, sqlValidator, queryExecutor, insightGenerator);
    }

    private void setupAiReply(String aiReply) {
        when(schemaContextProvider.getSchema()).thenReturn("CREATE TABLE users (id INT, name VARCHAR(255));");
        when(promptBuilder.build(anyString(), anyString())).thenReturn("prompt");
        when(chatClient.prompt()).thenReturn(requestSpec);
        when(requestSpec.user(anyString())).thenReturn(requestSpec);
        when(requestSpec.call()).thenReturn(callResponseSpec);
        when(callResponseSpec.content()).thenReturn(aiReply);
    }

    @Test
    @DisplayName("应该能接收用户消息并返回 AI 文字回复（无 SQL）")
    void shouldReturnAiTextResponse() {
        String aiReply = "我是 DataSense，一个对话式 BI 数据分析引擎。";
        setupAiReply(aiReply);
        when(sqlExtractor.extract(aiReply)).thenReturn(Optional.empty());

        DataSenseResponse response = chatService.chat("你好");

        assertThat(response).isNotNull();
        assertThat(response.text()).isEqualTo(aiReply);
        assertThat(response.sql()).isNull();
    }

    @Test
    @DisplayName("应该执行完整 NL2SQL 流程并返回查询结果和洞察")
    void shouldExecuteNl2SqlPipeline() {
        String aiReply = "```sql\nSELECT * FROM users\n```";
        String extractedSql = "SELECT * FROM users";
        List<Map<String, Object>> data = List.of(Map.of("id", 1, "name", "Alice"));
        InsightGenerator.Insight insight = new InsightGenerator.Insight("共查询到1条用户记录", "table");

        setupAiReply(aiReply);
        when(sqlExtractor.extract(aiReply)).thenReturn(Optional.of(extractedSql));
        when(sqlValidator.validate(extractedSql)).thenReturn(true);
        when(queryExecutor.execute(extractedSql)).thenReturn(data);
        when(insightGenerator.generate(anyString(), anyList())).thenReturn(insight);

        DataSenseResponse response = chatService.chat("查询所有用户");

        assertThat(response.text()).isEqualTo("共查询到1条用户记录");
        assertThat(response.sql()).isEqualTo(extractedSql);
        assertThat(response.rawData()).hasSize(1);
        assertThat(response.chartType()).isEqualTo("table");
        verify(sqlValidator).validate(extractedSql);
        verify(queryExecutor).execute(extractedSql);
        verify(insightGenerator).generate(anyString(), anyList());
    }

    @Test
    @DisplayName("危险 SQL 应被安全拦截")
    void shouldBlockDangerousSql() {
        String aiReply = "```sql\nDELETE FROM users\n```";
        String extractedSql = "DELETE FROM users";

        setupAiReply(aiReply);
        when(sqlExtractor.extract(aiReply)).thenReturn(Optional.of(extractedSql));
        when(sqlValidator.validate(extractedSql)).thenThrow(new SecurityException("禁止执行 DELETE"));

        DataSenseResponse response = chatService.chat("删除所有用户");

        assertThat(response.text()).contains("安全拦截");
        assertThat(response.sql()).isNull();
        verify(queryExecutor, never()).execute(anyString());
    }

    @Test
    @DisplayName("空消息应返回友好提示")
    void shouldHandleEmptyMessage() {
        DataSenseResponse response = chatService.chat("");
        assertThat(response).isNotNull();
        assertThat(response.text()).isNotBlank();
    }

    @Test
    @DisplayName("null 消息应返回友好提示")
    void shouldHandleNullMessage() {
        DataSenseResponse response = chatService.chat(null);
        assertThat(response).isNotNull();
        assertThat(response.text()).isNotBlank();
    }

    @Test
    @DisplayName("AI 调用异常应返回错误信息")
    void shouldHandleAiException() {
        when(schemaContextProvider.getSchema()).thenReturn("schema");
        when(promptBuilder.build(anyString(), anyString())).thenReturn("prompt");
        when(chatClient.prompt()).thenThrow(new RuntimeException("连接超时"));

        DataSenseResponse response = chatService.chat("测试");

        assertThat(response.text()).contains("出错");
    }
}
