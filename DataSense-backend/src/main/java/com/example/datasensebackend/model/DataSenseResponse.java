package com.example.datasensebackend.model;

import java.util.List;
import java.util.Map;

/**
 * 统一响应格式，包含 AI 文字回复、生成的 SQL、原始查询数据和建议图表类型
 */
public record DataSenseResponse(
        String text,                          // AI 文字回复/总结
        String sql,                           // 生成的 SQL（可选）
        List<Map<String, Object>> rawData,    // 查询结果数据（可选）
        String chartType                      // 建议图表类型：bar, line, pie, table（可选）
) {
    /**
     * 创建纯文本回复（无 SQL、无数据）
     */
    public static DataSenseResponse textOnly(String text) {
        return new DataSenseResponse(text, null, null, null);
    }

    /**
     * 创建带完整数据的回复
     */
    public static DataSenseResponse withData(String text, String sql,
                                             List<Map<String, Object>> rawData,
                                             String chartType) {
        return new DataSenseResponse(text, sql, rawData, chartType);
    }
}
