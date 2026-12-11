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

> 2026-12-10 按课堂记录的模块结构重组：页面统一进 `frontend/`，后端按
> config → routes → controllers → models → services / middleware / utils 分层。

```
youpume/
├── frontend/                    # 全部页面与前端资源（静态根目录）
│   ├── index.html               # 首页；其余 22 页（含后台 admin.html、AI 四页）
│   ├── css/                     # zhangjingheng.css 为全站唯一入口，其余按层拆分子文件
│   ├── js/                      # common.js 公共层 + 每页一个 IIFE 脚本
│   ├── data/                    # 8 份静态 JSON，接口不可用时回退
│   └── assets/images/           # 本地 SVG 图标、封面、头像
├── backend/
│   ├── app.js                   # 入口：中间件 → 静态资源 → 路由 → 404/错误 → 启动
│   ├── config/                  # index.js 端口与目录常量；db.js 连接池、建表、迁移
│   ├── routes/                  # index.js 总入口；content / auth / admin / ai / knowledge / session
│   ├── controllers/             # 每个实体一个：content / auth / adminSong / adminUser / adminPost / adminBean / stats
│   ├── models/                  # 每表一个：song / user / post / bean / token / code / block / stats
│   ├── middleware/              # auth（requireAuth / requireAdmin）、requestLog、error
│   ├── services/                # auth（scrypt 与令牌）、llm、prompt、rag、structured、context
│   ├── utils/                   # response（统一响应）、helper（文本 / 分页 / 脱敏）
│   ├── scripts/                 # init-db、seed-catalog、export-sql、migrations、schema.sql
│   ├── uploads/                 # 知识库上传文件
│   └── .env / .env.example / package.json
├── AGENTS.md / zjh_AGENTS.md     # 项目规则：自含版 / 详版
├── 24001010904-张敬恒-prompt.md  /  -interface.md  /  -database.md   # 提示词、接口、数据库三份记录
├── 24001010904-张敬恒.sql        # 数据库导出（14 表，可完整重建）
└── README.md
```

**分层硬约束**

- 路由文件只写「路径 → 控制器 + 中间件」，不得出现 SQL 与业务判断；
- 控制器只做参数校验与响应组装，不得直接 `db.query`；
- 模型层只写 SQL 与行结构转换，不得调用 `res`、不得返回 HTTP 状态；
- 新增一张表 → 新增一个 `models/xxxModel.js`；新增一个业务域 → 路由 + 控制器各一个文件；
- 共享能力（统一响应、分页、文本清洗）只放 `utils/`，禁止在多个控制器里复制粘贴。

**技术栈约束**

- 前端：仅原生 HTML / CSS / JavaScript，禁止第三方框架与 CDN 链接；复用三级项目的
  `frontend/css/zhangjingheng.css` 设计变量与 `frontend/js/common.js` 公共能力（SVG 图标库、Toast、本地存储）
- 后端：Node.js + Express，RESTful 风格；所有接口以 `/api/` 为前缀；端口固定 **8904**
  （学号后三位 904）；用 `express.static` 托管 `frontend/`（静态根目录）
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
- 前台 18 个页面统一只引用 `frontend/css/zhangjingheng.css`（姓名全拼，指导书约定），新增页面沿用该入口，
  不直接引用 base.css / pages.css；后台单独引用 base.css + zhangjingheng-admin.css
- 每个新增文件头部包含注释块：
  `姓名：张敬恒 | 学号：24001010904 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}`
- 页面 `<title>` 必须包含「张敬恒 24001010904」

## 四、记录文件（一律追加写入，禁止覆盖已有内容）

- `24001010904-张敬恒-prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加一行
  `时间 | 提示词全文 | 大模型名称`
- `24001010904-张敬恒-interface.md`（项目根目录）：每次创建或修改接口后，追加
  `接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间`
- `24001010904-张敬恒-database.md`（项目根目录）：每次建表、改表或插入数据后，按执行顺序追加对应 SQL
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

- 新建 HTML 页面后，在 `frontend/index.html`（首页导航）或 `frontend/ai.html`（AI 导航）中追加入口
- 任意页面之间的跳转不超过两次点击
- 聊天页必须支持：Enter 发送、Shift+Enter 换行、加载状态、请求中断、
  Markdown 与代码块渲染、会话列表与历史回放
