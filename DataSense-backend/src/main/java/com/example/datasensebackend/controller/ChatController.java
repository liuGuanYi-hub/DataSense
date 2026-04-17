package com.example.datasensebackend.controller;

import com.example.datasensebackend.model.ChatRequest;
import com.example.datasensebackend.model.DataSenseResponse;
import com.example.datasensebackend.service.ChatService;
import com.example.datasensebackend.service.SchemaContextProvider;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 聊天 REST 接口控制器
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ChatController {

    private final ChatService chatService;
    private final SchemaContextProvider schemaContextProvider;

    public ChatController(ChatService chatService, SchemaContextProvider schemaContextProvider) {
        this.chatService = chatService;
        this.schemaContextProvider = schemaContextProvider;
    }

    @PostMapping("/chat")
    public ResponseEntity<DataSenseResponse> chat(@RequestBody ChatRequest request) {
        if (request == null || request.message() == null) {
            return ResponseEntity.badRequest().build();
        }

        DataSenseResponse response;
        if (request.database() != null && !request.database().isBlank()) {
            response = chatService.chat(request.message(), request.database());
        } else {
            response = chatService.chat(request.message());
        }
        return ResponseEntity.ok(response);
    }

    /**
     * 获取所有可用的数据库列表
     */
    @GetMapping("/databases")
    public ResponseEntity<Map<String, Object>> getDatabases() {
        try {
            List<String> databases = schemaContextProvider.getAvailableDatabases();
            String defaultDatabase = schemaContextProvider.getDefaultDatabase();
            
            return ResponseEntity.ok(Map.of(
                "databases", databases,
                "defaultDatabase", defaultDatabase
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "获取数据库列表失败：" + e.getMessage()));
        }
    }
}
