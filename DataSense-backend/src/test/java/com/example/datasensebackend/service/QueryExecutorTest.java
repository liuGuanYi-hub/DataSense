package com.example.datasensebackend.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

/**
 * TDD: QueryExecutor 测试
 * 验证 SQL 执行并将结果转换为 List<Map>
 */
@ExtendWith(MockitoExtension.class)
class QueryExecutorTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private QueryExecutor queryExecutor;

    @Test
    @DisplayName("应该执行 SQL 并返回结果列表")
    void shouldExecuteAndReturnResults() {
        // Given
        String sql = "SELECT name, age FROM users";
        List<Map<String, Object>> mockResult = List.of(
                Map.of("name", "Alice", "age", 25),
                Map.of("name", "Bob", "age", 30)
        );
        when(jdbcTemplate.queryForList(sql)).thenReturn(mockResult);

        // When
        List<Map<String, Object>> result = queryExecutor.execute(sql);

        // Then
        assertThat(result).hasSize(2);
        assertThat(result.getFirst().get("name")).isEqualTo("Alice");
    }

    @Test
    @DisplayName("空结果集应返回空列表")
    void shouldReturnEmptyListForNoResults() {
        when(jdbcTemplate.queryForList(anyString())).thenReturn(List.of());

        List<Map<String, Object>> result = queryExecutor.execute("SELECT * FROM empty_table");

        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("SQL 执行异常应正确传播")
    void shouldPropagateException() {
        when(jdbcTemplate.queryForList(anyString()))
                .thenThrow(new RuntimeException("SQL syntax error"));

        assertThatThrownBy(() -> queryExecutor.execute("INVALID SQL"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("SQL syntax error");
    }
}
