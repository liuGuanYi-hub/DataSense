# 📊 DataSense — 对话式 BI 数据分析引擎

> **本地大模型 · NL2SQL · 数据零外泄**

DataSense 是一款基于本地大模型驱动的智能数据分析平台。它通过 NL2SQL（Natural Language to SQL）技术，允许非技术人员直接使用自然语言与数据库"对话"，自动生成查询逻辑、执行数据提取并即时渲染可视化图表。

核心理念：将数据分析的门槛降至零，同时通过本地化部署确保企业核心数据资产的绝对安全。

---

## ✨ 核心特性

- 🧠 **智能 NL2SQL 引擎**：基于本地部署的 Qwen2.5-7B 大模型，深度优化提示词工程（Prompt Engineering），实现高准确率的自然语言转 SQL 逻辑。
- 🛡️ **企业级安全沙箱**：内置核心组件 SqlValidator，采用严格的语义分析拦截非 SELECT 操作，杜绝 DROP、DELETE、UPDATE 等非法风险指令。
- 🔗 **Spring AI 原生集成**：全面拥抱 Spring AI 生态，利用 ChatClient 和 PromptTemplate 实现高效的大模型编排。
- 📊 **动态可视化**：前端根据后端返回的结构化数据，通过 ECharts 动态挂载并渲染柱状图、折线图、饼图，实现数据即时洞察。
- 🔒 **零数据外泄**：配合 Ollama 实现模型本地化运行，所有数据处理均在本地局域网内完成。

---

## 🚀 快速开始

### 1. 准备本地 AI 环境

确保已安装 Ollama 并拉取模型：

```bash
ollama run qwen2.5:7b
```

### 2. 后端配置

在 `src/main/resources/application.yml` 中配置你的数据库和模型地址：

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        model: qwen2.5:7b
  datasource:
    url: jdbc:mysql://localhost:3306/datasense
    username: YOUR_USERNAME
    password: YOUR_PASSWORD
```

### 3. 前端启动

```bash
cd datasense-frontend
npm install
npm run dev
```

---

## 🖼️ 界面预览

> 采用 **Aqua Fintech（冰青数据）** 视觉重塑，支持离线本地演示双库、只读 SQL 生成与 ECharts 多图表联动。

| 冰青数据工作台概览 | SQL 拷贝反馈与折线趋势图 | SaaS 演示库只读表结构 |
| :---: | :---: | :---: |
| ![DataSense 工作台概览](docs/screenshots/aqua-dashboard.png) | ![DataSense SQL 与折线图](docs/screenshots/nl2sql-line-chart.png) | ![DataSense 只读数据表](docs/screenshots/nl2sql-data-table.png) |

---

## 📂 项目结构

```text
DataSense/
├── DataSense-backend/       # 后端（Spring Boot 3.4 + Spring AI Ollama）
│   └── src/main/java/...    # controller / service / model / util
├── datasense-frontend/      # 前端（React + Vite + TypeScript + ECharts）
│   └── src/                 # components / services / types / __tests__
├── docs/
│   ├── architecture/        # 动态系统架构图
│   └── screenshots/         # 界面预览截图
├── DataSense_Roadmap.md     # 项目路线图
└── README.md
```

---

## 🛠️ 技术栈 / 核心逻辑

### 技术架构

**后端（DataSense-Backend）**

- 框架：Spring Boot 3.4（Java 21）
- AI 层：Spring AI Ollama
- 持久层：MyBatis-Plus / JDBC
- 数据库：MySQL 8.0
- 工具类：正则表达式提取器（SqlExtractor）、提示词构建器（PromptBuilder）

**前端（DataSense-Frontend）**

- 框架：React 19 + Vite
- 语言：TypeScript
- 样式：Tailwind CSS V4
- 图表：Apache ECharts
- 交互：Framer Motion 动效库

### 核心逻辑解析

项目通过以下步骤完成一次完整的数据对话：

1. **Context Injection**：SchemaContextProvider 动态读取 MySQL 元数据（DDL），将其作为上下文注入 Prompt。
2. **AI Reasoning**：Qwen2.5 根据用户问题和表结构生成标准 SQL。
3. **Sanity Check**：SqlValidator 对生成的 SQL 进行白名单校验。
4. **Data Insight**：获取数据后，AI 再次进行二次总结，提取核心结论。

---

## 👨‍💻 作者

转折点 - GitHub

主攻方向：Java 后端开发 / AI 工程化落地

---

## 🖼️ 动态系统架构图

![DataSense 动态系统架构图](docs/architecture/dynamic-archify-architecture.gif)

- [打开交互式动态架构图](docs/architecture/dynamic-archify-architecture.html)
- [查看架构源数据](docs/architecture/dynamic-archify-architecture.json)
