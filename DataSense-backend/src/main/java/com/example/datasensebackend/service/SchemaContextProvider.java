package com.example.datasensebackend.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Schema 上下文提供器 — 从 information_schema 动态获取数据库表结构
 */
@Component
public class SchemaContextProvider {

    private final JdbcTemplate jdbcTemplate;

    /**
     * Schema 缓存，避免每次查询都访问 information_schema
     * key: 数据库名，value: 该数据库的 Schema DDL
     */
    private final java.util.Map<String, String> schemaCache = new java.util.concurrent.ConcurrentHashMap<>();

    public SchemaContextProvider(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * 获取指定数据库的 Schema DDL 信息
     * 使用缓存机制，避免重复查询
     *
     * @param databaseName 数据库名，如果为 null 则使用默认数据库
     * @return 格式化的 DDL 文本
     */
    public String getSchema(String databaseName) {
        String dbName = databaseName != null ? databaseName : getDefaultDatabase();
        
        if (schemaCache.containsKey(dbName)) {
            return schemaCache.get(dbName);
        }

        synchronized (this) {
            if (schemaCache.containsKey(dbName)) {
                return schemaCache.get(dbName);
            }
            String schema = buildSchemaString(dbName);
            schemaCache.put(dbName, schema);
            return schema;
        }
    }

    /**
     * 获取默认数据库的 Schema（向后兼容）
     */
    public String getSchema() {
        return getSchema(null);
    }

    /**
     * 获取当前连接的默认数据库名
     */
    public String getDefaultDatabase() {
        String dbNameSql = "SELECT DATABASE()";
        return jdbcTemplate.queryForObject(dbNameSql, String.class);
    }

    /**
     * 获取所有可用的数据库列表（排除系统数据库）
     */
    public java.util.List<String> getAvailableDatabases() {
        String sql = """
                SELECT SCHEMA_NAME 
                FROM information_schema.SCHEMATA 
                WHERE SCHEMA_NAME NOT IN ('information_schema', 'mysql', 'performance_schema', 'sys')
                ORDER BY SCHEMA_NAME
                """;
        
        return jdbcTemplate.queryForList(sql, String.class);
    }

    /**
     * 强制刷新缓存（当表结构变化时调用）
     */
    public void refreshCache() {
        schemaCache.clear();
    }

    /**
     * 强制刷新指定数据库的缓存
     */
    public void refreshCache(String databaseName) {
        schemaCache.remove(databaseName);
    }

    private String buildSchemaString(String dbName) {
        // 获取所有表的列信息
        String columnsSql = """
                SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY, COLUMN_COMMENT
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = ?
                ORDER BY TABLE_NAME, ORDINAL_POSITION
                """;

        List<Map<String, Object>> columns = jdbcTemplate.queryForList(columnsSql, dbName);

        // 按表名分组，生成 DDL 风格描述
        return columns.stream()
                .collect(Collectors.groupingBy(row -> row.get("TABLE_NAME").toString()))
                .entrySet()
                .stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> formatTable(entry.getKey(), entry.getValue()))
                .collect(Collectors.joining("\n\n"));
    }

    private String formatTable(String tableName, List<Map<String, Object>> columns) {
        StringBuilder sb = new StringBuilder();
        sb.append("-- 表: ").append(tableName).append("\n");
        sb.append("CREATE TABLE ").append(tableName).append(" (\n");

        for (int i = 0; i < columns.size(); i++) {
            Map<String, Object> col = columns.get(i);
            sb.append("  ")
                    .append(col.get("COLUMN_NAME"))
                    .append(" ").append(col.get("COLUMN_TYPE"));

            if ("PRI".equals(col.get("COLUMN_KEY"))) {
                sb.append(" PRIMARY KEY");
            }
            if ("NO".equals(col.get("IS_NULLABLE"))) {
                sb.append(" NOT NULL");
            }

            Object comment = col.get("COLUMN_COMMENT");
            if (comment != null && !comment.toString().isEmpty()) {
                sb.append(" COMMENT '").append(comment).append("'");
            }

            if (i < columns.size() - 1) {
                sb.append(",");
            }
            sb.append("\n");
        }

        sb.append(");");
        return sb.toString();
    }
}
