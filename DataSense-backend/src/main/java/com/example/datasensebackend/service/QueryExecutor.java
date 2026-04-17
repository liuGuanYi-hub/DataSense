package com.example.datasensebackend.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

/**
 * SQL 动态执行器 — 使用 JdbcTemplate 执行经过安全校验的 SQL
 */
@Component
public class QueryExecutor {

    private final JdbcTemplate jdbcTemplate;

    public QueryExecutor(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * 执行 SQL 查询并返回结果（使用默认数据库）
     *
     * @param sql 经过安全校验的 SELECT 语句
     * @return 查询结果列表，每行是一个 Map
     */
    public List<Map<String, Object>> execute(String sql) {
        return execute(sql, null);
    }

    /**
     * 执行 SQL 查询并返回结果（指定数据库）
     *
     * @param sql 经过安全校验的 SELECT 语句
     * @param database 数据库名称，如果为 null 则使用默认数据库
     * @return 查询结果列表，每行是一个 Map
     */
    public List<Map<String, Object>> execute(String sql, String database) {
        if (database != null && !database.isBlank()) {
            // 切换到指定数据库
            jdbcTemplate.execute("USE `" + database + "`");
        }
        return jdbcTemplate.queryForList(sql);
    }
}
