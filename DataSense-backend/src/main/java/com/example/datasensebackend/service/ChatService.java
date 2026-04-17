package com.example.datasensebackend.service;

import com.example.datasensebackend.model.DataSenseResponse;

/**
 * 聊天服务接口 — 处理用户自然语言问题，返回结构化响应
 */
public interface ChatService {

    /**
     * 处理用户的自然语言消息（使用默认数据库）
     *
     * @param message 用户输入的文本
     * @return 包含 AI 回复、SQL、数据和图表建议的响应
     */
    DataSenseResponse chat(String message);

    /**
     * 处理用户的自然语言消息（指定数据库）
     *
     * @param message 用户输入的文本
     * @param database 数据库名称
     * @return 包含 AI 回复、SQL、数据和图表建议的响应
     */
    DataSenseResponse chat(String message, String database);
}
