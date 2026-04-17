package com.example.datasensebackend.model;

/**
 * 前端发送的聊天请求
 */
public record ChatRequest(String message, String database) {
}
