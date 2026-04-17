📊 DataSense 开发计划书 (Development Roadmap)
项目定义：基于本地 Qwen2.5-7B 大模型、Spring AI 与 React 的对话式 BI 数据分析引擎。
核心价值：零数据外泄，让非技术人员通过自然语言直接调取并分析业务数据库。

📅 阶段一：基础设施与 AI 链路打通 (Week 1)
重点：完成“环境从 0 到 1”的构建，确保 Java 能够丝滑召唤本地算力。

[ ] 1.1 环境固化

确认 Ollama 运行 Qwen2.5-7B 且端口 11434 正常暴露。

验证 MySQL 8.0 数据库连接。

[ ] 1.2 后端框架初始化 (Spring Boot)

引入 spring-ai-ollama-spring-boot-starter。

配置 application.yml 接入本地模型。

交付物：编写 ChatController，实现一个简单的 REST 接口，验证能收到模型的回复。

[ ] 1.3 前端框架初始化 (React + TS)

Vite 搭建项目，引入 Tailwind CSS v4。

交付物：基础对话 UI 布局（底部输入框，上方气泡流）。

📅 阶段二：NL2SQL 核心引擎开发 (Week 2)
重点：实现项目的“大脑”逻辑，即如何让 AI 听懂人话并写出正确的 SQL。

[ ] 2.1 Prompt Engineering (提示词工程)

设计 Schema Context 注入器：在 Prompt 中动态包含数据库 DDL 信息。

约束 AI 仅输出纯 SQL 代码块。

[ ] 2.2 SQL 提取器与校验器

开发正则解析工具，提取 sql ...  间的内容。

🛡️ 安全沙箱：实现 SQL 语法检查，强行拦截 DELETE, DROP, UPDATE 等非 SELECT 指令。

[ ] 2.3 动态执行器

利用 JDBC JdbcTemplate 执行生成的 SQL。

封装结果集，将 ResultSet 转换为通用的 List<Map<String, Object>>。

📅 阶段三：数据洞察与二次总结 (Week 2-3)
重点：让 AI 不仅仅是写 SQL，还要能解释结果。

[ ] 3.1 结果重组 (Re-Generation)

将数据库查询出的 JSON 结果再次喂给 AI。

引导 AI 生成：1. 文字总结；2. 建议的图表类型（bar, line, pie）。

[ ] 3.2 后端 API 规范化

定义统一响应格式 DataSenseResponse，包含 text, sql, rawData, chartType 字段。

📅 阶段四：前端可视化与交互打磨 (Week 3)
重点：提升用户体验，让数据“活”起来。

[ ] 4.1 ECharts 动态组件封装

编写 React 高阶组件，根据后端返回的 chartType 自动渲染对应的 ECharts 图表。

[ ] 4.2 会话状态管理

使用 React Hooks 管理消息历史，支持“加载中”状态（Skeleton 屏或加载动效）。

[ ] 4.3 体验优化

引入 react-markdown 渲染 AI 的总结文字。

亮点动效：使用 Framer Motion 为新消息添加弹出动画。

📅 阶段五：测试、优化与简历包装 (Week 4)
重点：确保系统稳定，并准备好演示素材。

[ ] 5.1 边界测试

测试 AI 无法理解的问题，设计“优雅的回退（Fallback）提示”。

[ ] 5.2 性能优化

如果可能，研究 Spring AI 的流式输出（Streaming），让文字逐个弹出。

[ ] 5.3 录制 Demo 与更新简历

录制一段从提问到出图表的视频。

按照我们之前讨论的 AI 工程师视角更新简历描述。