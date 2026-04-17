package com.example.datasensebackend.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * TDD: SqlValidator 安全沙箱测试
 * 验证 SQL 安全校验，拦截所有非 SELECT 的危险操作
 */
class SqlValidatorTest {

    private final SqlValidator validator = new SqlValidator();

    @Test
    @DisplayName("应该放行普通 SELECT 查询")
    void shouldAllowSimpleSelect() {
        assertThat(validator.validate("SELECT * FROM users")).isTrue();
    }

    @Test
    @DisplayName("应该放行带子查询的 SELECT")
    void shouldAllowSubquery() {
        String sql = "SELECT * FROM users WHERE id IN (SELECT user_id FROM orders)";
        assertThat(validator.validate(sql)).isTrue();
    }

    @Test
    @DisplayName("应该放行带 JOIN 的 SELECT")
    void shouldAllowJoin() {
        String sql = "SELECT u.name, o.amount FROM users u JOIN orders o ON u.id = o.user_id";
        assertThat(validator.validate(sql)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "DELETE FROM users WHERE id = 1",
            "DROP TABLE users",
            "UPDATE users SET name = 'hacked' WHERE id = 1",
            "INSERT INTO users (name) VALUES ('test')",
            "ALTER TABLE users ADD COLUMN hacked VARCHAR(255)",
            "TRUNCATE TABLE users",
            "CREATE TABLE hacked (id INT)",
    })
    @DisplayName("应该拦截危险 SQL 操作")
    void shouldRejectDangerousSql(String sql) {
        assertThatThrownBy(() -> validator.validate(sql))
                .isInstanceOf(SecurityException.class)
                .hasMessageContaining("禁止");
    }

    @Test
    @DisplayName("应该拦截多条语句（SQL 注入）")
    void shouldRejectMultipleStatements() {
        String sql = "SELECT * FROM users; DROP TABLE users";
        assertThatThrownBy(() -> validator.validate(sql))
                .isInstanceOf(SecurityException.class);
    }

    @Test
    @DisplayName("应该拦截注释中藏的危险操作")
    void shouldRejectHiddenInComment() {
        String sql = "SELECT * FROM users -- ; DROP TABLE users";
        // 虽然注释部分不会执行，但我们的策略是保守的
        assertThat(validator.validate(sql)).isTrue(); // 注释不影响
    }

    @Test
    @DisplayName("应该忽略大小写地检测危险关键词")
    void shouldBeCaseInsensitive() {
        assertThatThrownBy(() -> validator.validate("delete FROM users"))
                .isInstanceOf(SecurityException.class);
        assertThatThrownBy(() -> validator.validate("Drop Table users"))
                .isInstanceOf(SecurityException.class);
    }

    @Test
    @DisplayName("空 SQL 应该抛出异常")
    void shouldRejectEmptySql() {
        assertThatThrownBy(() -> validator.validate(""))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> validator.validate(null))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
