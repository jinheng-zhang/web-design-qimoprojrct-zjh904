<!--
姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
项目：youpume（有谱么 APP 复刻 + LLM 应用设计） | 端口：8904 | 命名前缀：zjh_
-->

# 有谱么 APP 复刻 · LLM 应用设计项目规则（zjh_AGENTS.md）

> 本文件是「高级网页设计 I · LLM 应用设计」四级项目 **youpume** 的工程规范，仅在本项目目录内生效。
> 端口固定 **8904**（学号后三位 904），文件与代码命名统一 **zjh_** 前缀。
> ⚠️ 与课堂实践主站 `web design/AGENTS.md` 相互独立，**不得混用**：
> `web design` 是纯静态练习站（诗词接口 3004 / 3005，无 Express、无数据库）；本项目是 Express + MySQL 的 LLM 应用，规则、端口、前缀均以本文件为准。

## 一、项目概况

有谱么是一站式智能曲谱 App。本项目在三级项目已完成的 15 个静态页面之上，
新增一套前后端分离的 LLM 应用：Node.js + Express 中间层保管 API Key 并转发请求，
前端通过 `/api/ai/*` 与大模型交互，实现多轮对话、知识库问答（RAG）与
评论情感分类（Harness Engineering）三类 AI 能力。

## 二、目录结构与技术栈

```
youpume/
├── index.html 等 15 个页面      # 三级项目成果，保持不动
├── css/  js/  data/  assets/   # 三级项目成果，保持不动
├── frontend/                    # 本次新增：AI 前端
│   ├── index.html               # AI 智能中心（导航页，必须在此追加新页面入口）
│   ├── ai-chat.html             # AI 曲谱助手（多轮对话）
│   ├── ai-knowledge.html        # 曲谱知识库（RAG）
│   ├── ai-review.html           # 评论情感分析（Harness）
│   ├── css/ai.css
│   └── js/ai-common.js / ai-chat.js / ai-knowledge.js / ai-review.js
├── backend/                     # 本次新增：Express 中间层
│   ├── server.js                # 服务入口，静态托管 + 路由挂载
│   ├── .env                     # 真实凭据，禁止提交（已在 .gitignore 中）
│   ├── .env.example             # 环境变量模板
│   ├── package.json
│   ├── db/index.js              # mysql2 连接池
│   ├── db/schema.sql            # 建表语句 + 测试数据
│   ├── routes/ai.js             # /api/ai/*        聊天、知识库问答、情感分析、对比实验
│   ├── routes/knowledge.js      # /api/knowledge/* 上传、文档列表、删除、检索测试
│   ├── routes/session.js        # /api/session/*   会话增删改查、历史回放、压缩
│   └── services/
│       ├── llm.js               # OpenAI 兼容调用封装、平台切换、错误码映射
│       ├── prompt.js            # 各场景 system prompt 与少样本示例
│       ├── context.js           # Token 预算控制与历史压缩
│       ├── rag.js               # 解析、切分、关键词向量化、Top-K 检索
│       └── structured.js        # JSON 解析、字段校验、重试与兜底
├── zjh_AGENTS.md                # 本文件（项目规则，zjh_ 前缀）
├── AGENTS.md                    # 规则入口（仅指向本文件，便于工具自动读取）
├── zjh_prompt.md                # 提示词记录（时间 | 提示词全文 | 大模型名称）
├── zjh_interface.md             # 接口文档（53 个接口，含请求与响应示例）
├── zjh_database.md              # 数据库文档（14 张表，可完整重建）
└── README.md
```

**技术栈约束**

- 前端：仅原生 HTML / CSS / JavaScript，禁止第三方框架与 CDN 链接；复用三级项目的
  `css/base.css` 设计变量与 `js/common.js` 公共能力（SVG 图标库、Toast、本地存储）
- 后端：Node.js + Express，RESTful 风格；所有接口以 `/api/` 为前缀；端口固定 **8904**
  （学号后三位 904）；用 `express.static` 托管项目根目录与 `frontend/`
- 数据库：MySQL 8.0，凭据只写入 `backend/.env`（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、
  `DB_PORT`、`DB_NAME`），不得出现在代码与本文件中；`.env` 必须加入 `.gitignore`
- 依赖安装：`npm config set registry https://registry.npmmirror.com` 后 `npm i`

## 三、命名与注释

- 新增 CSS 类名、JS 变量名、JS 函数名一律以 `zjh_` 开头，AI 模块样式类统一为 `zjh_ai_`
- 数据库表名与字段名一律以 `zjh_` 开头（现有 14 张表）
  - LLM 应用 6 张：`zjh_ai_session`、`zjh_ai_message`、`zjh_kb_document`、`zjh_kb_chunk`、
    `zjh_review_result`、`zjh_ai_platform`
  - 三级项目业务 8 张：`zjh_song`、`zjh_user`、`zjh_auth_token`、`zjh_post`、`zjh_favorite`、
    `zjh_bean_log`、`zjh_content_block`、`zjh_verify_code`
- 三级项目既有类名 `zhangjingheng_` / `zj_` 属于历史代码，保持不变、不追溯改名
- 前台 18 个页面统一只引用 `css/zhangjingheng.css`（姓名全拼，指导书约定），新增页面沿用该入口，
  不直接引用 base.css / pages.css；后台单独引用 base.css + zhangjingheng-admin.css
- 每个新增文件头部包含注释块：
  `姓名：张敬恒 | 学号：24001010904 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}`
- 页面 `<title>` 必须包含「张敬恒 24001010904」

## 四、记录文件（一律追加写入，禁止覆盖已有内容）

- `zjh_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加一行
  `时间 | 提示词全文 | 大模型名称`
- `zjh_interface.md`（项目根目录）：每次创建或修改接口后，追加
  `接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间`
- `zjh_database.md`（项目根目录）：每次建表、改表或插入数据后，按执行顺序追加对应 SQL
  （含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库；
  改完库执行 `npm run export-sql`（在 backend 下）同步导出 `24001010904-张敬恒.sql`

## 五、接口与响应规范

- 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，
  `code = 0` 表示成功，非 0 表示失败
- 所有前端请求与响应输出到浏览器控制台（`console.log` / `console.error`）
- 后端必须打印发送给大模型的请求体与模型返回内容，作为报告截图取证
- 错误码映射：401 → 5001 Key 无效；402 → 5004 余额不足；404 → 5006 模型或地址错误；
  429 → 5007 触发限流；超时 → 5002；其他 → 5003

## 六、安全红线

1. API Key 只出现在 `backend/.env`，不写进前端代码、不写进 `zjh_AGENTS.md`、不提交 Git
2. `.env` 必须在 `.gitignore` 中
3. 截图与文档中的 Key 一律打码为 `sk-****`
4. 前端只与自己的后端通信，不直接请求大模型平台

## 七、模型平台

所有平台均兼容 OpenAI 接口格式，切换平台只需改三个值：`baseURL`、`model`、`apiKey`。

| 平台 | BaseURL | 模型 |
| --- | --- | --- |
| 硅基流动（默认） | `https://api.siliconflow.cn/v1` | `deepseek-ai/DeepSeek-V4-Flash` |
| 七牛云 | `https://api.qnaigc.com/v1` | `qiniu/conatus-free` |

## 八、前端约定

- 新建 HTML 页面后，必须在 `frontend/index.html` 中追加超链接入口
- 任意页面之间的跳转不超过两次点击
- 聊天页必须支持：Enter 发送、Shift+Enter 换行、加载状态、请求中断、
  Markdown 与代码块渲染、会话列表与历史回放
