package com.example.datasensebackend.util;

import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 从 AI 回复文本中提取 SQL 代码块
 * 支持 ```sql ... ``` 和 ``` ... ``` 两种格式
 */
@Component
public class SqlExtractor {

    /**
     * 匹配 ```sql 或 ``` 代码块中的内容
     * - (?i) 不区分大小写
     * - sql? 可选的 sql 标识
     */
    private static final Pattern SQL_BLOCK_PATTERN =
            Pattern.compile("```(?:sql)?\\s*\\n(.*?)\\n?```", Pattern.DOTALL | Pattern.CASE_INSENSITIVE);

    /**
     * 从 AI 回复中提取 SQL 语句
     *
     * @param aiReply AI 的完整回复文本
     * @return 提取到的 SQL，如果找不到则返回 empty
     */
    public Optional<String> extract(String aiReply) {
        if (aiReply == null || aiReply.isBlank()) {
            return Optional.empty();
        }

        Matcher matcher = SQL_BLOCK_PATTERN.matcher(aiReply);
        if (matcher.find()) {
            String sql = matcher.group(1).trim();
            return sql.isEmpty() ? Optional.empty() : Optional.of(sql);
        }

        return Optional.empty();
    }
}
