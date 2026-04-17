package com.example.datasensebackend.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * TDD: PromptBuilder 测试
 * 验证 Prompt 构建逻辑
 */
class PromptBuilderTest {

    private final PromptBuilder promptBuilder = new PromptBuilder();

    @Test
    @DisplayName("构建的 Prompt 应包含 Schema 信息")
    void shouldContainSchemaInfo() {
        String schema = "CREATE TABLE users (id INT, name VARCHAR(255), age INT);";
        String userQuery = "查询所有用户";

        String prompt = promptBuilder.build(schema, userQuery);

        assertThat(prompt).contains(schema);
        assertThat(prompt).contains(userQuery);
    }

    @Test
    @DisplayName("构建的 Prompt 应包含 SQL 输出约束")
    void shouldContainSqlConstraint() {
        String prompt = promptBuilder.build("schema", "query");

        assertThat(prompt).containsIgnoringCase("SELECT");
        assertThat(prompt).contains("```sql");
    }

    @Test
    @DisplayName("构建的 Prompt 应包含安全约束")
    void shouldContainSafetyConstraint() {
        String prompt = promptBuilder.build("schema", "query");

        // 应该要求只执行 SELECT
        assertThat(prompt).containsIgnoringCase("SELECT");
    }

    @Test
    @DisplayName("Prompt 应包含角色设定")
    void shouldContainRoleDefinition() {
        String prompt = promptBuilder.build("schema", "query");

        assertThat(prompt).isNotBlank();
        // 应该有系统角色描述
        assertThat(prompt.length()).isGreaterThan(50);
    }
}
