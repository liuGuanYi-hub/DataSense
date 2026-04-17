package com.example.datasensebackend.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * TDD: SqlExtractor 测试
 * 验证从 AI 回复中提取 SQL 代码块的各种场景
 */
class SqlExtractorTest {

    private final SqlExtractor extractor = new SqlExtractor();

    @Test
    @DisplayName("应该从标准 ```sql 代码块中提取 SQL")
    void shouldExtractFromStandardSqlBlock() {
        String aiReply = """
                根据您的问题，我生成了以下 SQL：
                ```sql
                SELECT name, age FROM users WHERE age > 18
                ```
                这个查询会返回所有成年用户。
                """;

        Optional<String> sql = extractor.extract(aiReply);

        assertThat(sql).isPresent();
        assertThat(sql.get().trim()).isEqualTo("SELECT name, age FROM users WHERE age > 18");
    }

    @Test
    @DisplayName("应该从无语言标识的代码块中提取 SQL")
    void shouldExtractFromPlainCodeBlock() {
        String aiReply = """
                ```
                SELECT COUNT(*) FROM orders
                ```
                """;

        Optional<String> sql = extractor.extract(aiReply);

        assertThat(sql).isPresent();
        assertThat(sql.get().trim()).isEqualTo("SELECT COUNT(*) FROM orders");
    }

    @Test
    @DisplayName("应该处理多行 SQL")
    void shouldHandleMultiLineSql() {
        String aiReply = """
                ```sql
                SELECT u.name, COUNT(o.id) AS order_count
                FROM users u
                LEFT JOIN orders o ON u.id = o.user_id
                GROUP BY u.name
                ORDER BY order_count DESC
                ```
                """;

        Optional<String> sql = extractor.extract(aiReply);

        assertThat(sql).isPresent();
        assertThat(sql.get()).contains("LEFT JOIN");
        assertThat(sql.get()).contains("GROUP BY");
    }

    @Test
    @DisplayName("无代码块时返回 empty")
    void shouldReturnEmptyWhenNoCodeBlock() {
        String aiReply = "这是一个普通的文字回复，没有 SQL。";

        Optional<String> sql = extractor.extract(aiReply);

        assertThat(sql).isEmpty();
    }

    @Test
    @DisplayName("空文本返回 empty")
    void shouldReturnEmptyForEmptyText() {
        assertThat(extractor.extract("")).isEmpty();
        assertThat(extractor.extract(null)).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"```SQL", "```sql", "```Sql"})
    @DisplayName("应该不区分大小写地识别 SQL 标识")
    void shouldBeCaseInsensitive(String prefix) {
        String aiReply = prefix + "\nSELECT 1\n```";

        Optional<String> sql = extractor.extract(aiReply);

        assertThat(sql).isPresent();
    }
}
