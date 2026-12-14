# 有谱么 APP 一比一复刻

> 高级网页设计 I 期末作品 · 张敬恒 · 24001010904
> 仿「有谱么」（yoopu.me）智能乐谱 App 制作的移动端网站，纯原生 HTML / CSS / JavaScript 实现。
> 四级项目在此基础上新增 **LLM 应用设计模块**：Node.js + Express 中间层接入大模型 API，
> 实现多轮对话、知识库问答（RAG）与评论情感分类（Harness Engineering）。

## 项目地址

| 平台 | 仓库地址 | 说明 |
| --- | --- | --- |
| Gitee（主） | <https://gitee.com/zhang-jingheng5614/web-design-904-siji> | 公开仓库，35 次提交，可按功能粒度回溯 |
| GitHub（镜像） | <https://github.com/jinheng-zhang/web-design-qimoprojrct-zjh904> | 双远程同步，两端 SHA 一致 |

本地克隆：

```bash
git clone https://gitee.com/zhang-jingheng5614/web-design-904-siji.git
cd web-design-904-siji/youpume
```

## 零、LLM 应用设计模块（四级项目）

> 目录：`backend/`（Express 中间层）+ `frontend/`（AI 页面）　端口：**8904**（学号后三位 904）

### 0.1 功能总览

| 模块 | 页面 | 能力 |
| --- | --- | --- |
| AI 智能中心 | `frontend/ai.html` | 服务状态检测、模型平台切换、统一导航入口 |
| AI 曲谱助手 | `frontend/ai-chat.html` | 多轮对话、历史会话增删改查、历史回放、上下文 Token 预算与压缩、在线客服人设、Markdown 与代码块渲染、Enter 发送 / Shift+Enter 换行、请求中断 |
| 曲谱知识库 | `frontend/ai-knowledge.html` | 文件上传（拖拽）、文本解析、分块切分、关键词向量化入库、Top-K 检索、带引用来源的知识库问答、文档删除 |
| 评论情感分析 | `frontend/ai-review.html` | 评论转结构化 JSON（情感极性 / 置信度 / 维度 / 实体 / 摘要 / 人工复核标记）、字段校验、失败重试与兜底、提示词对比实验 |

### 0.2 技术架构

```
浏览器页面 → fetch /api/ai/* → Express 中间层（校验·拼提示词·转发·统一响应·日志）
                                        ↓
                              大模型 API（硅基流动 / 七牛云，OpenAI 兼容）
                                        ↓
                              MySQL 8.0（会话 / 消息 / 知识库 / 分析结果）
```

- **API Key 只存放在 `backend/.env`**，前端源码、`AGENTS.md`、Git 提交记录中均无密钥
- 后端统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`
- 所有请求与响应打印到浏览器控制台；后端终端打印发送给 LLM 的完整请求体

### 0.3 环境准备

```bash
# 1. Node.js 24 及以上（本机 v22 亦可运行）、MySQL 8.0
node -v && mysql --version

# 2. 安装后端依赖（国内镜像）
cd backend
npm config set registry https://registry.npmmirror.com
npm i

# 3. 配置环境变量
cp .env.example .env      # Windows: copy .env.example .env
```

编辑 `backend/.env`：

```ini
PORT=8904
LLM_PLATFORM=siliconflow

# 硅基流动：注册 https://cloud.siliconflow.cn/i/9wCm24bz 邀请码 9wCm24bz
#           实名认证 → 领取认证专享礼 → API 密钥新建
SILICONFLOW_API_KEY=sk-你的Key
SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1
SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash

# 七牛云：注册 https://s.qiniu.com/VrIZNf
QINIU_API_KEY=
QINIU_BASE_URL=https://api.qnaigc.com/v1
QINIU_MODEL=qiniu/conatus-free

# 数据库
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的密码
DB_NAME=youpume_llm
```

### 0.4 初始化数据库

```bash
# 方式一：一键脚本（建库 + 建表 + 导入测试数据 + 校验条数）
cd backend
npm run init-db
```

脚本输出示例：

```
[1/3] 数据库 youpume_llm 就绪
[2/3] 表结构执行完成：成功 14 条，失败 0 条
[3/3] 数据校验：
       zjh_ai_session        8 条
       zjh_ai_message       21 条
       zjh_kb_document       8 条
       zjh_kb_chunk          8 条
       zjh_review_result     8 条
       zjh_ai_platform       8 条
```

```bash
# 方式二：手工执行 SQL（注意指定 utf8mb4，否则中文会乱码）
mysql -uroot -p --default-character-set=utf8mb4 < backend/scripts/schema.sql
```

该脚本创建 **13** 张表，分两部分：

- LLM 应用（6 张）：`zjh_ai_session`、`zjh_ai_message`、`zjh_kb_document`、`zjh_kb_chunk`、
  `zjh_review_result`、`zjh_ai_platform`，每张表插入不少于 8 条真实业务测试数据。
- 三级项目业务（7 张）：`zjh_song`、`zjh_user`、`zjh_auth_token`、`zjh_post`、`zjh_favorite`、
  `zjh_bean_log`、`zjh_content_block`，由 `db/seed-catalog.js` 从 `frontend/data/*.json` 幂等导入。

后端启动时也会自动执行建表语句（幂等），但测试数据需通过上述方式导入。
只想重置业务数据时，可单独执行 `npm run init-catalog`。

### 0.5 启动

```bash
cd backend
npm start
```

启动成功后终端输出：

```
============================================================
 有谱么 · LLM 应用设计后端已启动
 监听端口   : 8904（学号后三位 904）
 大模型平台 : 硅基流动 SiliconFlow（siliconflow）
 模型名称   : deepseek-ai/DeepSeek-V4-Flash
 数据库     : 已连接 youpume_llm
 静态页面   : http://localhost:8904/index.html
 AI 导航页  : http://localhost:8904/ai.html
============================================================
```

访问地址：

| 地址 | 说明 |
| --- | --- |
| `http://localhost:8904/index.html` | 有谱么首页（三级项目 19 个页面） |
| `http://localhost:8904/mine.html` | 我的页面（含「AI 智能中心」入口） |
| `http://localhost:8904/ai.html` | AI 智能中心（推荐入口） |

> 未配置 API Key 时后端自动进入 **Mock 模式**，返回本地构造的回答，
> 保证页面与流程可完整演示；填入 Key 并重启后即为真实模型调用。
> 修改 `.env` 后必须重启后端才会生效。

### 0.6 换平台只改三个值

所有平台均兼容 OpenAI 接口格式，切换平台仅需改 `baseURL`、`model`、`apiKey`，
前端下拉框即可热切换，无需改动业务代码：

| 平台 | BaseURL | 模型 |
| --- | --- | --- |
| 硅基流动 | `https://api.siliconflow.cn/v1` | `deepseek-ai/DeepSeek-V4-Flash` |
| 七牛云 | `https://api.qnaigc.com/v1` | `qiniu/conatus-free` |

### 0.7 工程记录文件

| 文件 | 内容 |
| --- | --- |
| `AGENTS.md` | 项目规则（唯一完整版）：目录约定、命名约定、代码风格、分层职责、接口响应、14 张表清单、记录文件、安全红线、模型平台 |
| `24001010904-张敬恒-prompt.md` | 提示词记录：`时间 \| 提示词全文 \| 大模型名称`，不少于 10 条 |
| `24001010904-张敬恒-interface.md` | 接口文档：53 个接口（AI 18 + 业务 35），含路径、方法、请求参数与响应 JSON 示例 |
| `24001010904-张敬恒-apifox.md` | 接口测试材料：Apifox 导入步骤、环境与断言脚本、58 条用例（正常/异常/权限）、报告导出与截图位置 |
| `24001010904-张敬恒-apifox-collection.json` | 一键回测集合（Postman v2.1）：51 个请求 / 7 个分组，断言与 token 流转内置，导入 Apifox 即可直接运行 |
| `24001010904-张敬恒-database.md` | 数据库文档：建表 SQL + 每表 ≥8 条测试数据，可据此完整重建数据库 |
| `24001010904-张敬恒.sql` | 数据库导出文件（14 张表 / 339 行），位于项目根目录，由 `npm run export-sql` 生成，实测可完整重建 |

---

### 0.8 三级项目业务后端（2026-12-07 新增）

在原有 LLM 中间层基础上，补齐了三级项目要求的前后端能力，同一端口 8904 同时服务前台、后台与 AI 页面：

| 能力 | 实现 | 相关文件 |
| --- | --- | --- |
| 曲谱 REST 接口 | 列表/详情/增删改查/上下架，支持关键词、状态、分页 | `backend/routes/`（content / auth / admin 三个路由） |
| 注册登录 | scrypt 加盐密码、7 天令牌、Bearer 校验、禁用即失效 | `backend/services/auth.js` |
| 后台统计 | 曲谱/用户/动态/收藏聚合 + 图表数据 | `GET /api/admin/stats` |
| 业务数据表 | 曲谱、用户、令牌、动态、收藏、谱豆、内容块 | `backend/scripts/schema.sql` |
| 数据导入 | 从 `frontend/data/*.json` 幂等导入，启动自动补齐 | `backend/scripts/seed-catalog.js` |
| 前端接口层 | 自动探测接口，失败回退本地 JSON | `frontend/js/common.js` |
| Canvas 图表 | 柱状/折线/环形，无第三方库 | `frontend/js/zjh_chart.js` |

启动后即可用 `904 / 123456` 进入 `admin.html`；接口文档见 `24001010904-张敬恒-interface.md`，表结构见 `24001010904-张敬恒-database.md`。
接口测试材料见 `24001010904-张敬恒-apifox.md`（58 条用例 + 断言脚本）；可一键导入 Apifox 的回测集合是 `24001010904-张敬恒-apifox-collection.json`（51 个请求，地址与变量全部内置）。

## 一、项目介绍

「有谱么」是一款面向吉他、尤克里里、钢琴爱好者的智能曲谱 App。本项目一比一复刻其核心体验：
随身曲谱书、海量曲谱检索、智能曲谱排版（和弦与歌词对齐）、一键转调、变调夹、自动滚屏、
节拍器、练琴打卡领谱豆、谱友社区等，并以网站形式完整呈现（桌面端呈现手机外壳，移动端自动全屏）。

## 二、页面结构（19 个页面）

> 第三轮按 5 张 App 真机截图（分类 / 收藏 / 我的 / 个人主页 / 个人信息）再次精修：
> 分类页改为「推荐·分类 + 求谱 + 艺人 chips + 艺人卡片流」，收藏页改为「今日练琴圆环 + 本月坚持天数 + 纯文字列表」，
> 我的页改为白底 + 浅粉会员卡 + 细线图标，个人主页对齐截图，并新增「个人信息」页。
> 底部导航为 **发现 / 收藏 / 搜索（红色圆形大按钮）/ 谱豆 / 我**，
> 搜索页、社区页、练琴记录页、个人主页、个人信息页为推入页（无底部导航）。

| 页面 | 文件 | 类型 | 内容 |
| --- | --- | --- | --- |
| 首页·发现 | `index.html` | 一级页面 | 推荐/分类顶部切换、歌曲分组三列曲谱版本卡（含上传者头像与收藏数）、热门歌手横滑、分类 Tab 艺人列表（艺人/热门/新手/指弹/古典/古风 chips + 艺人卡片）、求谱入口 |
| 曲谱详情 | `song.html` | 三级内容页 | 曲谱信息、一键转调、变调夹、拍速、名称显示（名称/图示/级数）、段落进度、自动滚屏、收藏、练琴计时、最近浏览记录 |
| 排行榜 | `ranking.html` | 二级栏目页 | 热门曲谱榜、练琴榜、收藏榜 |
| 曲谱分类 | `category.html` | 二级栏目页 | 推荐/分类顶部切换 + 求谱按钮、艺人分类 chips（艺人/热门/新手/指弹/古典/古风）、艺人卡片流（歌曲数·曲谱数）、按歌手筛选曲谱视图、和弦查询（本地 SVG 指板图） |
| 搜索 | `search.html` | 三级推入页 | 返回+搜索框头部、搜索历史、热门搜索 chips、防抖实时检索（无 TabBar） |
| 社区 | `community.html` | 二级推入页 | 由发现页「求谱」进入，推荐/最新/求谱话题、动态流、点赞、关联曲谱（无 TabBar） |
| 动态详情 | `post.html` | 三级内容页 | 动态正文、评论列表、发表评论 |
| 我的收藏 | `favorite.html` | Tab 页 | 今日练琴圆环（按每日目标计算进度）+ 本月已坚持练琴天数、曲谱/谱单/最近浏览三选项卡、⋮ 操作面板（查看曲谱/移出收藏）、排序、下拉刷新、右下 + 按钮 |
| 练琴记录 | `practice.html` | 二级推入页 | 2026年10月+上个月/下个月切换、当日练琴/每日目标/当月累计/练琴榜统计卡、打卡日历（打卡日红圈、今天虚线圈）、练习排名（无 TabBar） |
| 谱豆 | `pudou.html` | Tab 页 | 0 谱豆余额+充值、赚取谱豆（每日练琴打卡/制作曲谱）、使用谱豆商品卡（30天会员 100 / 50元现金红包 1000 / 500元现金红包 10000） |
| 我的 | `mine.html` | Tab 页 | 昵称 Hengx1ng、我的个人页（跳转个人主页）、头像+个人信息、浅粉会员卡、乐器-吉他⇅/黑夜模式-自动⇅、客服与帮助/系统通知(未读红点)/和弦查询(Am)/有谱榜/有谱么电脑版/关于/AI 智能中心、隐私设置/退出登录 |
| 我的个人页 | `profile.html` | 二级推入页 | Hengx1ng/地球资料、Pu 统计（1.6年 Pu龄 / Pu上榜 / 原创 / 本月人气）、全部/有声/无声/指弹作品 Tab、卡通空态（无 TabBar） |
| 个人信息 | `profile-edit.html` | 三级推入页 | 头像选择（6 张素材网格）、昵称/所在地/性别/简介编辑（底部面板 + 正则校验 + `PUT /api/me/profile` 落库）、账号管理（当前登录设备列表/微信/手机/邮箱绑定状态）、退出登录、注销账号（`DELETE /api/me`）（无 TabBar） |
| 登录入口 | `login.html` | 入口页 | 微信一键登录（`POST /api/auth/wechat` 模拟授权）+ 头像昵称「上次通过微信授权登录」+ 暂不登录 + 底部手机/Apple/QQ 圆形入口 |
| 手机邮箱登录 | `login-phone.html` | 入口页 | 左对齐大标题 + 白色胶囊输入框，输入即校验，「下一步」按 `POST /api/auth/exists` 结果分流到创建账号或验证码登录 |
| 创建账号 / 验证码登录 | `register.html` | 入口页 | 一页双模式（`?mode=register` 显示「创建账号 + 账号不存在」、`?mode=login` 显示「验证码登录」），内嵌「发送验证码」按钮与 60s 倒计时，验证通过即建号或登录 |
| 账号密码登录 | `login-pass.html` | 入口页 | 管理员与演示账号专用，`POST /api/auth/login` 校验 scrypt 密码，支持密码显隐，管理员登录后直接进后台 |
| 节拍器 | `metronome.html` | 工具页 | Web Audio 节拍器、BPM/拍号/重音、点击测速、节奏预设 |
| 后台管理 | `admin.html` | 管理页 | 管理员令牌登录闸门、统计卡片 + 三个 Canvas 图表、曲谱增删改查/上下架、用户/动态/谱豆三个实体各自的增删改查 + 搜索 + 分页，全部表格分页；经「我的」页底部版本文字隐藏进入 |

## 三、技术架构

```
youpume/                                 # 项目根目录（独立仓库）
├── frontend/                            # 前端：23 个页面 + 样式 + 脚本 + 图片 + 静态数据
│   ├── index.html                       # 首页（发现）
│   ├── song.html 等 22 个页面            # 列表 / 详情 / 搜索 / 收藏 / 社区 / 练琴 / 我的 / 登录注册 / 后台 / AI 四页
│   ├── css/
│   │   ├── zhangjingheng.css            # 全站唯一入口（姓名全拼），@import 基础与页面两个模块
│   │   ├── zhangjingheng-base.css       # 设计变量、手机外壳、状态栏（灵动岛）、TabBar、通用组件、动画三件套
│   │   ├── zhangjingheng-pages.css      # 各业务页面样式（含登录 / 注册双模式）
│   │   ├── zhangjingheng-song.css       # 曲谱详情页（和弦排版、控制条、滚屏）
│   │   ├── zhangjingheng-admin.css      # 后台管理页（登录闸门、图表、弹窗、分页）
│   │   └── zhangjingheng-ai.css         # AI 四页样式
│   ├── js/
│   │   ├── common.js                    # 图标库、接口层与静态回退、登录态、Toast、本地存储、指板图
│   │   ├── zjh_chart.js                 # 原生 Canvas 图表（柱状 / 折线 / 环形，含动画与自适应）
│   │   ├── admin.js / song.js 等         # 每页独立 IIFE
│   │   └── ai-chat.js / ai-knowledge.js  # AI 页面脚本
│   ├── data/                            # 8 份静态 JSON，接口不可用时自动回退
│   └── assets/images/                   # 本地 SVG：logo、8 张封面、6 个头像（均不含文字）
├── backend/                             # 后端：按 config → routes → controllers → models → services 分层
│   ├── app.js                           # 入口：跨域 → 请求体 → 日志 → 静态资源 → 路由 → 404/错误 → 启动
│   ├── config/
│   │   ├── index.js                     # 端口与目录常量（唯一路径来源）
│   │   └── db.js                        # MySQL 连接池、query、启动建表与字段迁移
│   ├── routes/                          # 只写「路径 → 控制器」
│   │   ├── index.js                     # 接口总入口：内容 / 账号 / 后台 / AI 四个模块
│   │   ├── content.js                   # 结构数据块、社区、曲谱、搜索
│   │   ├── auth.js                      # 注册登录、验证码、微信、我的资料与设备
│   │   ├── admin.js                     # 统计 + 曲谱 / 用户 / 动态 / 谱豆四个实体
│   │   └── ai.js / knowledge.js / session.js
│   ├── controllers/                     # 取参数、校验、组织响应（每个实体一个小文件）
│   │   ├── contentController.js         # 前台内容
│   │   ├── authController.js            # 账号体系
│   │   ├── adminSongController.js       # 后台曲谱
│   │   ├── adminUserController.js       # 后台用户
│   │   ├── adminPostController.js       # 后台动态
│   │   ├── adminBeanController.js       # 后台谱豆
│   │   └── statsController.js           # 仪表盘统计
│   ├── models/                          # 只写 SQL 与行结构转换
│   │   ├── songModel.js                 # zjh_song：列表 / 详情 / 搜索 / 增删改查 / 上下架
│   │   ├── userModel.js                 # zjh_user：查人 / 建号 / 改资料 / 后台增删改查
│   │   ├── postModel.js                 # zjh_post：动态前台与后台
│   │   ├── beanModel.js                 # zjh_bean_log：谱豆流水
│   │   ├── tokenModel.js                # zjh_auth_token：签发 / 校验 / 吊销 / 设备
│   │   ├── codeModel.js                 # zjh_verify_code：验证码
│   │   ├── blockModel.js                # zjh_content_block：结构数据块
│   │   └── statsModel.js                # 统计聚合与图表数据
│   ├── middleware/                      # auth.js（requireAuth / requireAdmin）、requestLog.js、error.js
│   ├── services/                        # auth.js（scrypt 密码 / 令牌）、llm.js、prompt.js、rag.js、structured.js、context.js
│   ├── utils/                           # response.js（统一响应）、helper.js（文本 / 分页 / 账号脱敏）
│   ├── scripts/                         # init-db.js、seed-catalog.js、export-sql.js、migrations.js、schema.sql
│   ├── uploads/                         # 知识库上传文件
│   ├── .env / .env.example              # 数据库与模型密钥（.env 不入库）
│   └── package.json
├── AGENTS.md                                              # 项目规则（唯一完整版）
├── 24001010904-张敬恒-prompt.md                            # 提示词记录（≥10 条）
├── 24001010904-张敬恒-interface.md                         # 接口文档（53 个接口）
├── 24001010904-张敬恒-database.md                          # 数据库文档（建表 + 测试数据）
├── 24001010904-张敬恒.sql                                 # 数据库导出（建表 + 测试数据，可完整重建）
└── README.md
**后端分层职责**（按课堂结构：controller / model / route / middleware 各管一件事）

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

这样拆分后，每个文件只做一件事：改一个接口只需动「路由一行 + 控制器一个函数」，
查一处 SQL 只需打开对应 `*Model.js`，答辩时按层次讲解也不会绕。

**技术要点**

- 零依赖：不适用任何第三方 CSS / JS 库（无 Bootstrap / jQuery / Vue / React / Tailwind），无 CDN、无网络字体、无网络图片；
- 图标全部为手绘 SVG（`common.js` 内置图标库 + `<use>` 引用），封面/头像为本地 SVG 插画；
- 数据层双通道：启动时探测 `/api/health`，后端在线则走 REST 接口（Express + MySQL），
  离线或静态托管时自动回退 `frontend/data/*.json`，页面无需改代码即可在两种环境运行；
- 后台图表为手写 Canvas（`frontend/js/zjh_chart.js`），数据全部来自 `/api/admin/stats` 的 SQL 聚合结果；
- 布局未使用 `<table>`，后台管理表格使用 div + CSS Grid 实现；
- 命名规范：布局选择器统一 `zhangjingheng_` 前缀（如 `zhangjingheng_tabbar`），所有文件注释含完整学号姓名，页面 `<title>` 含学号姓名。

## 四、JavaScript 效果清单（共 24 项）

1. 发现页「推荐 / 分类」顶部选项卡切换 + 歌曲分组卡片流渲染
2. 曲谱版本卡：三列网格、上传者头像、收藏数/评分、点击进入曲谱详情
3. 热门歌手横滑区：横向滚动 + 歌曲/曲谱统计
4. 分类 Tab 艺人列表：艺人/热门/新手/指弹/古典/古风 chips 切换 + 艺人卡片（按曲谱数降序）
5. 搜索：输入防抖 200ms 实时检索（优先调用 `/api/search`，离线回退本地过滤）+ 关键词高亮 + 搜索历史持久化
6. 登录体系：微信一键（模拟 openid 复用账号）/ 手机邮箱验证码（服务端 6 位码 + 5 分钟有效 + 60 秒防重发）/ 账号密码（scrypt + Bearer 令牌）三条通道，个人资料读写与设备列表均走鉴权接口
6. 一键转调：±6 半音，和弦按十二平均律实时重算
7. 名称显示三模式：名称 / 图示（本地 SVG 和弦指板图，含自动横按绘制）/ 级数（按大调音阶计算罗马数字级数）
8. 自动滚屏：三档速度、rAF 帧精确控制、到底自动停止
9. 收藏：localStorage 持久化，收藏夹实时同步；最近浏览自动记录
10. 收藏页：今日练琴圆环（SVG stroke-dashoffset + 每日目标比例）、曲谱/谱单/最近浏览切换、⋮ 底部操作面板（查看曲谱 / 移出收藏夹）、排序、下拉刷新
11. 练琴记录页：上个月/下个月日历翻页、打卡日红圈、今天虚线圈、练习排名
12. 节拍器：Web Audio API 实时合成节拍音（无音频文件）、精准调度、点击测速
13. 练琴计时：计时累计写入本地存储，可兑换谱豆
14. 谱豆页：充值入口、赚谱豆任务跳转、商品卡兑换（余额校验）
15. 个人主页：作品分类 Tab 切换（全部/有声/无声/指弹）、列表/网格视图切换、空态提示
16. 登录：账号格式校验、验证码 60s 倒计时、协议勾选校验、登录态持久化
17. 设置开关 / 乐器与黑夜模式循环切换 / 社区点赞 / 评论发表等本地状态交互，配套 Toast 轻提示
18. 状态栏灵动岛：实时时钟 + 头像 + 绿点 + 信号电量（与 App 截图一致）
19. 个人信息页：底部面板编辑昵称/所在地/性别/简介（正则校验 + 非法输入红色提示）、头像本地素材轮换、注销账号二次确认
20. 分类页：按歌手筛选曲谱视图（`category.html?artist=`）、艺人卡片跳转搜索（`search.html?kw=`）
21. 注册 / 密码登录：账号与密码强度实时校验、错误定位到输入框、注册即登录、管理员自动进入后台
22. 后台管理：令牌鉴权、四个实体（曲谱/用户/动态/谱豆）各自的新增·编辑·删除弹窗、四个表格分页与服务端搜索、图片与状态即时刷新
23. 后台图表：手写 Canvas 绘制柱状/折线/环形图，绘制过程带缓动动画，窗口缩放自动重绘
24. 动画三件套：收藏心跳（`@keyframes` 缩放）、列表滚动淡入（`transition` + IntersectionObserver）、加载骨架屏微光（背景位移动画）

## 五、安装运行指南

本项目有两种运行方式：**后端模式**（Express + MySQL，登录/注册/后台 CRUD 全可用）与**静态模式**（只用浏览器打开，数据自动回退本地 JSON）。本目录是独立仓库，与课堂实践主站 `web design` 同级，不随主站一起构建部署。

**方式一：后端模式（推荐，功能完整）**

```bash
cd youpume/backend
npm install            # 首次运行
npm run init-db        # 建库 + 建表 + 导入业务数据（需要 MySQL 8.0）
npm run export-sql     # 可选：导出 24001010904-张敬恒.sql（建表 + 全部测试数据）
npm start              # 等价 node app.js，监听 8904
```

浏览器访问：

| 地址 | 说明 |
| --- | --- |
| <http://localhost:8904/index.html> | 有谱么前台首页 |
| <http://localhost:8904/admin.html> | 后台管理（需管理员登录） |
| <http://localhost:8904/ai.html> | AI 智能中心（对话 / 知识库 / 评审三页入口） |

课程演示账号（全站仅此一个，前台、后台、微信、验证码登录都进入它）：

| 账号 | 密码 | 说明 |
| --- | --- | --- |
| `904` | `123456` | 管理员角色，可进后台；带 4 条收藏、8 条谱豆记录、1260 分钟练琴时长 |

**方式二：静态服务器（无需后端）**

```bash
cd youpume/frontend
python -m http.server 8080
```

浏览器访问 <http://localhost:8080/index.html>。此时接口自动回退到 `frontend/data/*.json`，
登录状态仅保存在浏览器，后台管理可点「离线只读预览」查看数据（写操作禁用）。

**方式三：直接双击打开（受限）**

`file://` 协议下 `fetch` 读取 JSON 会被浏览器拦截，仅适合查看静态结构，不建议用于演示。

**方式四：发布到 Git 仓库（已发布，无需重复）**

本项目已托管并公开，无需重新初始化：

| 远程名 | 地址 |
| --- | --- |
| `origin`（Gitee，主） | `https://gitee.com/zhang-jingheng5614/web-design-904-siji.git` |
| `github`（镜像，SSH 443） | `ssh://git@ssh.github.com:443/jinheng-zhang/web-design-qimoprojrct-zjh904.git` |

```bash
git remote -v            # 确认双远程
git push origin master   # 推 Gitee
git push github master   # 推 GitHub
```

> 前端为 `express.static` 托管 + 真实 MySQL 后端（路径 A），静态 Pages 无法启动 Express，
> 因此发布方式选「Git 发布」：仓库公开可 clone、提交 31 次、commit message 按 Conventional Commits 规范，
> 本地按「五、运行方式」启动即可完整复现。

## 六、目录与命名规范说明

- 前端页面统一放在 `frontend/`，首页为 `frontend/index.html`；图片统一置于 `frontend/assets/images/`，无中文目录与中文文件名；
- 前台 18 个页面统一只引用一个外部样式 `frontend/css/zhangjingheng.css`（姓名全拼，按指导书要求），内部再 `@import` 基础与页面两个模块；
- 布局选择器以姓名拼音 `zhangjingheng_` 开头（如 `zhangjingheng_phone`、`zhangjingheng_tabbar`、`zhangjingheng_songsec`）；
- 每个 CSS / JS 文件头部注释均包含完整学号与姓名，每个页面 `<title>` 亦包含学号姓名；
- 所有图片为本地 SVG，不含任何文字，避免「带文字的图」违规；
- **图标方案**：全站图标为**内联 SVG**（159 处，统一定义在 `frontend/js/common.js` 的图标表，各页按需注入），
  对应指导书「自定义图标不少于 3 处」的要求——与 iconfont 字形方案等价：全部本地、无字体文件网络请求、无 CDN、
  可用 `currentColor` 随 CSS 变量换色；不使用 emoji 或外部图标库；
- **LLM 模块新增类名**统一以 `zjh_ai_` 开头，后端变量、函数与数据库表名以 `zjh_` 开头。

## 七、已知限制（演示版）

- 调音器需麦克风权限，演示版未开放（点击有提示）；
- 打印、会员功能为提示性演示，不产生真实扣费；
- 验证码由服务端生成并写入 `zjh_verify_code`（5 分钟有效、60 秒防重发、用后即失效），但课程环境没有短信网关，验证码随接口返回并显示在页面提示里；
- 微信一键登录为模拟授权（固定 openid `wx_demo_904`），未接入微信开放平台；密码登录、验证码校验、资料读写与后台鉴权均为真实后端校验；
- 后台管理需启动 8904 后端并登录管理员账号；静态部署时仅提供离线只读预览；
- 演示账号 `904 / 123456` 仅供课程验收，正式环境应删除或改为强密码。
