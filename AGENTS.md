<!--
姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
项目：youpume（有谱么 APP 复刻 + LLM 应用设计） | 端口：8904 | 命名前缀：zjh_
-->

# AGENTS.md · youpume 项目规则

有谱么 App 复刻（三级项目）与 LLM 应用设计（四级项目）合体工程：原生 HTML/CSS/JS 前端 +
Node.js/Express 中间层 + MySQL 8。本文件是项目规则的**自含完整版**，AI 工具与开发者在动手前必须先读本文件；
更细的逐层目录说明、14 张表清单、模型平台对照见同目录 `zjh_AGENTS.md`。

> ⚠️ 本文件只属于 **youpume** 项目，与课堂实践主站 `web design/` 的规则、端口、前缀完全独立，禁止混用。

## 一、目录约定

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
│   ├── config/        # 端口与目录常量、连接池、建表与迁移
│   ├── routes/        # 路径 → 控制器 + 中间件，不含 SQL
│   ├── controllers/   # 参数校验与响应组装，不直接查库
│   ├── models/        # 一表一文件，只写 SQL
│   ├── services/      # 密码/令牌、大模型调度、RAG、上下文压缩
│   ├── middleware/    # auth（requireAuth/requireAdmin）、requestLog、error
│   ├── utils/         # response（统一响应）、helper（分页/文本/脱敏）
│   ├── scripts/       # init-db、seed-catalog、export-sql、migrations、schema.sql
│   └── uploads/       # 知识库上传文件（不入库）
├── AGENTS.md / zjh_AGENTS.md                                    # 规则自含版 / 详版
├── 24001010904-张敬恒-prompt.md / -interface.md / -database.md  # 三份过程记录
├── 24001010904-张敬恒.sql                                       # 数据库导出
└── README.md
```

**分层硬约束**：路由只写「路径 → 控制器 + 中间件」；控制器不出现 `db.query`；模型层不碰 `res`；
共享能力（统一响应、分页、文本清洗）只放 `utils/`，禁止在多处复制粘贴。

## 二、命名约定

- **代码标识符**：新增 CSS 类名、JS 变量、JS 函数一律 `zjh_` 开头；AI 模块样式类统一 `zjh_ai_` 前缀
- **数据库**：表名与字段名一律 `zjh_` 开头，现 14 张表（业务 8 + LLM 6），新增表同步补 `models/xxxModel.js`
- **样式入口**：前台页面只引用 `frontend/css/zhangjingheng.css`（姓名全拼，指导书要求），不再直接引用子样式；
  后台单独引用 `base.css` + `zhangjingheng-admin.css`
- **历史类名**：三级项目遗留的 `zhangjingheng_` / `zj_` 前缀保持不变，不追溯改名
- **记录文件**：提交物按附录 B 命名 `学号-姓名-xxx.md`；内部约定文件用 `zjh_` 前缀
- **禁止**：拼音缩写无意义命名（如 `a1`、`tmp2`）、汉字文件名（提交物除外）、与业务无关的 `test.html` 等杂物

## 三、代码风格

- 缩进 2 空格，HTML/CSS/JS 一律 UTF-8 无 BOM；语句结尾加分号，字符串统一单引号（模板字符串除外）
- 前端只用原生三件套：`fetch` 取数、`addEventListener` 绑定、`querySelector` 操作 DOM；
  每页脚本写成 IIFE 避免全局污染，公共能力从 `js/common.js` 引入
- 禁止：Vue / React / jQuery / Bootstrap / 任何 UI 组件库 / 任何 CDN 在线资源；图片、图标、字体全部本地
- 后端用 `async/await`，异常统一交给 `middleware/error.js`；响应一律走 `utils/response.js` 的 `ok/fail`
- **文件头注释**（每个 HTML/CSS/JS 与后端源码文件）：
  `姓名：张敬恒 | 学号：24001010904 | 时间：yyyy-mm-dd | 大模型：{本次使用的模型名}`
- 页面 `<title>` 必须包含「张敬恒 24001010904」

## 四、接口与响应

- 所有接口以 `/api/` 开头，RESTful 风格；端口固定 **8904**（学号后三位 904）
- 统一响应：`{ "code": 0, "message": "ok", "msg": "ok", "data": {...} }`，`code = 0` 成功
- 错误码：4001 参数错误 / 4005 资源不存在 / 4011 未登录 / 4030 无权限 / 4290 请求过频 / 5001–5007 模型与网络异常
- 后台写接口必须挂 `requireAuth` + `requireAdmin`，未登录返回 401，前端统一拦截跳登录页

## 五、记录文件（追加写入，禁止覆盖）

- `24001010904-张敬恒-prompt.md`：每次向 AI 发出开发指令后追加 `时间 | 提示词全文 | 大模型名称`，不少于 10 条
- `24001010904-张敬恒-interface.md`：新增或修改接口后追加路径、方法、请求参数（含示例）、响应 JSON 示例
- `24001010904-张敬恒-database.md`：建表/改表/插数据后按执行顺序追加 SQL，仅凭此文件即可重建库
- 改库后执行 `npm run export-sql`（在 `backend/` 下）同步根目录 `24001010904-张敬恒.sql`

## 六、安全红线

1. API Key 只存在于 `backend/.env`，不进前端代码、不进文档、不进 Git；`.env` 必须在 `.gitignore` 中
2. 截图与文档中的密钥一律打码为 `sk-****`
3. 前端只与自己的后端通信，不直接请求大模型平台
4. 密码用 scrypt 加盐存储，禁止明文；令牌 7 天过期，禁用用户即刻失效
