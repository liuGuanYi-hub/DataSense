package com.example.datasensebackend.controller;

import com.example.datasensebackend.model.DataSenseResponse;
import com.example.datasensebackend.service.ChatService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * TDD: ChatController 单元测试
 * 使用 MockMvc 验证 HTTP 接口行为
 */
@WebMvcTest(ChatController.class)
class ChatControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ChatService chatService;

    @Test
    @DisplayName("POST /api/chat 应返回 200 和 AI 回复")
    void shouldReturnOkWithAiResponse() throws Exception {
        // Given
        DataSenseResponse response = DataSenseResponse.textOnly("Hello from AI!");
        when(chatService.chat(anyString())).thenReturn(response);

        // When & Then
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\": \"你好\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.text").value("Hello from AI!"));
    }

    @Test
    @DisplayName("POST /api/chat 空 body 应返回 400")
    void shouldReturn400ForEmptyBody() throws Exception {
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("POST /api/chat 正常请求验证")
    void shouldProcessNormalRequest() throws Exception {
        DataSenseResponse response = DataSenseResponse.textOnly("纯文本回复");
        when(chatService.chat(anyString())).thenReturn(response);

        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\": \"测试\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.text").value("纯文本回复"));
    }
}
