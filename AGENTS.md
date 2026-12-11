<!--
姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
项目：youpume（有谱么 APP 复刻 + LLM 应用设计） | 端口：8904 | 命名前缀：zjh_
-->

# AGENTS.md · youpume 项目规则

有谱么 App 复刻（三级项目）与 LLM 应用设计（四级项目）合体工程：原生 HTML/CSS/JS 前端 +
Node.js/Express 中间层 + MySQL 8。本文件是项目规则的**唯一完整版**，AI 工具与开发者动手前必须先读；
目录结构、命名、代码风格、接口、数据库、记录文件、安全红线全部写在这里，不再另设副文件。

> ⚠️ 本文件只属于 **youpume** 项目，与课堂实践主站 `web design/` 的规则、端口、前缀完全独立，禁止混用：
> `web design` 是纯静态练习站（诗词接口 3004 / 3005，无 Express、无数据库）；本项目是 Express + MySQL 的完整应用。

## 一、项目概况与技术栈

有谱么是一站式智能曲谱 App。在三级项目 18 个前台页面之上，新增一套前后端分离的 LLM 应用：
Express 中间层保管 API Key 并转发请求，前端通过 `/api/ai/*` 与大模型交互，实现多轮对话、
知识库问答（RAG）与评论情感分类（Harness Engineering）三类 AI 能力。

- 前端：仅原生 HTML / CSS / JavaScript，禁止第三方框架与 CDN
- 后端：Node.js + Express，RESTful 风格，所有接口以 `/api/` 开头，端口固定 **8904**（学号后三位 904）
- 数据库：MySQL 8.0，凭据只写入 `backend/.env`（`DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME`）
- 依赖安装：`npm config set registry https://registry.npmmirror.com` 后 `npm i`

## 二、目录约定

前后端分离，前端资源按类型分目录，后端按分层分目录。所有路径与代码标识符一律英文。

```
youpume/
├── frontend/          # 静态根目录，由 express.static 托管
│   ├── *.html         # 23 个页面：18 前台 + admin.html + AI 四页
│   ├── css/           # zhangjingheng.css 为全站唯一样式入口
│   ├── js/            # common.js 公共层 + 每页一个 IIFE 脚本
│   ├── data/          # 8 份静态 JSON，接口不可用时回退
│   └── assets/images/ # 本地图片与内联 SVG 图标
├── backend/
│   ├── app.js         # 入口：中间件 → 静态托管 → 路由 → 404/异常 → 启动
│   ├── config/        # index.js 端口与目录常量；db.js 连接池、建表、迁移
│   ├── routes/        # index.js 总入口；content / auth / admin / ai / knowledge / session
│   ├── controllers/   # 每个实体一个：content / auth / adminSong / adminUser / adminPost / adminBean / stats
│   ├── models/        # 每表一个：song / user / post / bean / token / code / block / stats
│   ├── services/      # auth（scrypt 与令牌）、llm、prompt、rag、structured、context
│   ├── middleware/    # auth（requireAuth / requireAdmin）、requestLog、error
│   ├── utils/         # response（统一响应）、helper（分页 / 文本 / 脱敏）
│   ├── scripts/       # init-db、seed-catalog、export-sql、migrations、schema.sql
│   └── uploads/       # 知识库上传文件（不入库）
├── AGENTS.md                                                     # 项目规则（本文件）
├── README.md                                                     # 项目概况、架构、运行步骤
├── 24001010904-张敬恒-prompt.md / -interface.md / -database.md   # 三份过程记录
└── 24001010904-张敬恒.sql                                        # 数据库导出（可完整重建）
```

**分层职责**

| 层 | 目录 | 只负责 | 不负责 |
| --- | --- | --- | --- |
| 入口 | `backend/app.js` | 装配中间件、静态资源、挂路由、启动 | 任何业务判断 |
| 配置 | `backend/config/` | 端口、目录常量、连接池与建表 | 业务查询 |
| 路由 | `backend/routes/` | 路径 → 控制器，挂鉴权中间件 | 参数校验与 SQL |
| 控制器 | `backend/controllers/` | 取参数、校验、组织响应 | 拼 SQL |
| 模型 | `backend/models/` | 单表 SQL 与行结构转换 | HTTP 状态与文案 |
| 中间件 | `backend/middleware/` | 鉴权、日志、404 与异常 | 业务逻辑 |
| 服务 | `backend/services/` | 密码哈希、令牌、大模型调度、RAG | 路由注册 |
| 工具 | `backend/utils/` | 统一响应、分页、文本与脱敏 | 业务规则 |

**分层硬约束**：路由只写「路径 → 控制器 + 中间件」；控制器不出现 `db.query`；模型层不碰 `res`；
共享能力（统一响应、分页、文本清洗）只放 `utils/`，禁止在多处复制粘贴。

## 三、命名约定

- **代码标识符**：新增 CSS 类名、JS 变量、JS 函数一律 `zjh_` 开头；AI 模块样式类统一 `zjh_ai_` 前缀
- **数据库**：表名与字段名一律 `zjh_` 开头（14 张表见第六节），新增表同步补 `models/xxxModel.js`
- **样式入口**：前台页面只引用 `frontend/css/zhangjingheng.css`（姓名全拼，指导书要求），内部 `@import`
  `zhangjingheng-base.css` 与 `zhangjingheng-pages.css`；后台单独引用 `zhangjingheng-base.css` +
  `zhangjingheng-admin.css`；AI 页引用 `zhangjingheng-ai.css`。所有样式文件统一以姓名全拼开头
- **历史类名**：三级项目遗留的 `zhangjingheng_` / `zj_` 前缀保持不变，不追溯改名
- **记录文件**：提交物按附录 B 命名 `学号-姓名-xxx.md`；内部约定文件用 `zjh_` 前缀
- **禁止**：拼音缩写无意义命名（如 `a1`、`tmp2`）、汉字文件名（提交物除外）、与业务无关的 `test.html` 等杂物

## 四、代码风格

- 缩进 2 空格，HTML/CSS/JS 一律 UTF-8 无 BOM；语句结尾加分号，字符串统一单引号（模板字符串除外）
- 前端只用原生三件套：`fetch` 取数、`addEventListener` 绑定、`querySelector` 操作 DOM；
  每页脚本写成 IIFE 避免全局污染，公共能力从 `js/common.js` 引入
- 禁止：Vue / React / jQuery / Bootstrap / 任何 UI 组件库 / 任何 CDN 在线资源；图片、图标、字体全部本地
- 后端用 `async/await`，异常统一交给 `middleware/error.js`；响应一律走 `utils/response.js` 的 `ok/fail`
- **文件头注释**（每个 HTML/CSS/JS 与后端源码文件）：
  `姓名：张敬恒 | 学号：24001010904 | 时间：yyyy-mm-dd | 大模型：{本次使用的模型名}`
- 页面 `<title>` 必须包含「张敬恒 24001010904」

## 五、接口与响应

- RESTful 风格，所有接口以 `/api/` 开头；`GET` 取数、`POST` 新增、`PUT` 修改、`DELETE` 删除
- 统一响应：`{ "code": 0, "message": "ok", "msg": "ok", "data": {...} }`，`code = 0` 成功
- 业务错误码：4001 参数错误 / 4005 资源不存在 / 4011 未登录 / 4030 无权限 / 4290 请求过频
- 大模型与网络错误码：401 → 5001 Key 无效；402 → 5004 余额不足；404 → 5006 模型或地址错误；
  429 → 5007 触发限流；超时 → 5002；其他 → 5003
- 后台写接口必须挂 `requireAuth` + `requireAdmin`，未登录返回 401，前端统一拦截跳登录页
- 所有前端请求与响应输出到浏览器控制台（`console.log` / `console.error`）；
  后端必须打印发送给大模型的请求体与模型返回内容，作为报告截图取证

## 六、数据库

14 张表，全部 `zjh_` 前缀：

- LLM 应用 6 张：`zjh_ai_session`、`zjh_ai_message`、`zjh_kb_document`、`zjh_kb_chunk`、
  `zjh_review_result`、`zjh_ai_platform`
- 三级项目业务 8 张：`zjh_song`、`zjh_user`、`zjh_auth_token`、`zjh_post`、`zjh_favorite`、
  `zjh_bean_log`、`zjh_content_block`、`zjh_verify_code`

建表语句集中在 `backend/scripts/schema.sql`，启动时幂等执行（只跑 `CREATE TABLE`，不插数据）；
后加字段的迁移放 `backend/scripts/migrations.js`；改库后执行 `npm run export-sql`（在 `backend/` 下）
同步导出根目录 `24001010904-张敬恒.sql`。

## 七、记录文件（一律追加写入，禁止覆盖已有内容）

- `24001010904-张敬恒-prompt.md`：每次向 AI 发出开发指令后追加 `时间 | 提示词全文 | 大模型名称`，不少于 10 条
- `24001010904-张敬恒-interface.md`：新增或修改接口后追加路径、方法、请求参数（含示例）、响应 JSON 示例
- `24001010904-张敬恒-database.md`：建表/改表/插数据后按执行顺序追加 SQL（含测试数据 INSERT），
  仅凭此文件即可在新机器上完整重建数据库

## 八、安全红线

1. API Key 只出现在 `backend/.env`，不写进前端代码、不写进本文件、不提交 Git
2. `.env` 必须在 `.gitignore` 中
3. 截图与文档中的 Key 一律打码为 `sk-****`
4. 前端只与自己的后端通信，不直接请求大模型平台
5. 密码用 scrypt 加盐存储，禁止明文；令牌 7 天过期，禁用用户即刻失效

## 九、前端约定

- 新建 HTML 页面后，在 `frontend/index.html`（首页导航）或 `frontend/ai.html`（AI 导航）中追加入口
- 任意页面之间的跳转不超过两次点击
- 聊天页必须支持：Enter 发送、Shift+Enter 换行、加载状态、请求中断、
  Markdown 与代码块渲染、会话列表与历史回放

## 十、模型平台

所有平台均兼容 OpenAI 接口格式，切换平台只需改三个值：`baseURL`、`model`、`apiKey`。

| 平台 | BaseURL | 模型 |
| --- | --- | --- |
| 硅基流动（默认） | `https://api.siliconflow.cn/v1` | `deepseek-ai/DeepSeek-V4-Flash` |
| 七牛云 | `https://api.qnaigc.com/v1` | `qiniu/conatus-free` |
