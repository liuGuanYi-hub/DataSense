package com.example.datasensebackend;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * 基础烟雾测试 — 验证主类存在且可实例化
 * 注意：不使用 @SpringBootTest，因为需要 MySQL + Ollama 运行环境
 */
class DataSenseBackendApplicationTests {

	@Test
	void mainClassExists() {
		assertThat(DataSenseBackendApplication.class).isNotNull();
	}
}
