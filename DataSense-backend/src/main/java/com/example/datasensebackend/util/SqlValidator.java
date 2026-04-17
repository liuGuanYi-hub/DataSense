package com.example.datasensebackend.util;

import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.regex.Pattern;

/**
 * SQL 安全沙箱 — 仅允许 SELECT 查询，拦截所有危险操作
 */
@Component
public class SqlValidator {

    /**
     * 被禁止的 SQL 关键词集合（大写）
     */
    private static final Set<String> FORBIDDEN_KEYWORDS = Set.of(
            "DELETE", "DROP", "UPDATE", "INSERT", "ALTER",
            "TRUNCATE", "CREATE", "REPLACE", "RENAME", "GRANT", "REVOKE"
    );

    /**
     * 检测分号分隔的多条语句（排除字符串内的分号）
     * 简化实现：检测 SQL 中是否存在分号后紧跟非空白字符
     */
    private static final Pattern MULTI_STATEMENT_PATTERN =
            Pattern.compile(";\\s*\\S+", Pattern.CASE_INSENSITIVE);

    /**
     * 校验 SQL 是否安全
     *
     * @param sql 待校验的 SQL 语句
     * @return true 如果 SQL 安全
     * @throws SecurityException      如果 SQL 包含危险操作
     * @throws IllegalArgumentException 如果 SQL 为空
     */
    public boolean validate(String sql) {
        if (sql == null || sql.isBlank()) {
            throw new IllegalArgumentException("SQL 语句不能为空");
        }

        // 去除行内注释（-- 后的内容）
        String cleanedSql = sql.replaceAll("--.*$", "").trim();

        // 检测多条语句
        if (MULTI_STATEMENT_PATTERN.matcher(cleanedSql).find()) {
            throw new SecurityException("禁止执行多条 SQL 语句，疑似 SQL 注入攻击");
        }

        // 提取第一个有意义的关键词
        String upperSql = cleanedSql.toUpperCase().trim();

        // 检测是否以 SELECT/WITH 开头（WITH 用于 CTE）
        if (!upperSql.startsWith("SELECT") && !upperSql.startsWith("WITH") && !upperSql.startsWith("(SELECT")) {
            // 检查是否是被禁止的操作
            for (String keyword : FORBIDDEN_KEYWORDS) {
                if (upperSql.startsWith(keyword)) {
                    throw new SecurityException("禁止执行 " + keyword + " 操作，仅允许 SELECT 查询");
                }
            }
            throw new SecurityException("禁止执行非 SELECT 操作");
        }

        // 额外检查：即使以 SELECT 开头，内部也不应包含危险子句
        // （防止 SELECT ... INTO OUTFILE 类攻击）
        if (upperSql.contains("INTO OUTFILE") || upperSql.contains("INTO DUMPFILE")) {
            throw new SecurityException("禁止使用 INTO OUTFILE/DUMPFILE");
        }

        return true;
    }
}
