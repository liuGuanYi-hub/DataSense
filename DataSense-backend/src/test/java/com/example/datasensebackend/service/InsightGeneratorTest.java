package com.example.datasensebackend.service;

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

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

/**
 * TDD: InsightGenerator 测试
 * 验证数据二次总结逻辑
 */
@ExtendWith(MockitoExtension.class)
class InsightGeneratorTest {

    @Mock
    private ChatClient.Builder chatClientBuilder;
    @Mock
    private ChatClient chatClient;
    @Mock
    private ChatClientRequestSpec requestSpec;
    @Mock
    private CallResponseSpec callResponseSpec;

    private InsightGenerator insightGenerator;

    @BeforeEach
    void setUp() {
        when(chatClientBuilder.build()).thenReturn(chatClient);
        insightGenerator = new InsightGenerator(chatClientBuilder);
    }

    private void setupAiReply(String aiReply) {
        when(chatClient.prompt()).thenReturn(requestSpec);
        when(requestSpec.user(anyString())).thenReturn(requestSpec);
        when(requestSpec.call()).thenReturn(callResponseSpec);
        when(callResponseSpec.content()).thenReturn(aiReply);
    }

    @Test
    @DisplayName("应该返回包含 summary 和 chartType 的洞察结果")
    void shouldReturnInsightWithSummaryAndChartType() {
        setupAiReply("""
                【总结】销售数据显示，第三季度表现最佳，环比增长15%。
                【图表类型】bar
                """);

        InsightGenerator.Insight insight = insightGenerator.generate(
                "按季度统计销售总额",
                List.of(
                        Map.of("quarter", "Q1", "total", 10000),
                        Map.of("quarter", "Q2", "total", 12000),
                        Map.of("quarter", "Q3", "total", 13800)
                )
        );

        assertThat(insight).isNotNull();
        assertThat(insight.summary()).isNotBlank();
        assertThat(insight.chartType()).isNotNull();
    }

    @Test
    @DisplayName("AI 回复解析不到图表类型时应默认为 table")
    void shouldDefaultToTableWhenNoChartType() {
        setupAiReply("这是数据分析结果，没有明确的图表建议。");

        InsightGenerator.Insight insight = insightGenerator.generate(
                "查询用户列表", List.of(Map.of("name", "Alice")));

        assertThat(insight.chartType()).isEqualTo("table");
    }

    @Test
    @DisplayName("空数据应返回适当的总结")
    void shouldHandleEmptyData() {
        setupAiReply("【总结】查询结果为空，未找到匹配数据。\n【图表类型】table");

        InsightGenerator.Insight insight = insightGenerator.generate("查询", List.of());

        assertThat(insight).isNotNull();
        assertThat(insight.summary()).isNotBlank();
    }
}
