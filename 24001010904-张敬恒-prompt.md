# 提示词记录 · 有谱么 LLM 应用设计

> 姓名：张敬恒 | 学号：24001010904 | 课程：高级网页设计 I
> 维护方式：每次向 AI 发出开发指令后追加一行，禁止覆盖历史记录
> 格式：`时间 | 提示词全文 | 大模型名称`

---

2026-12-03 09:45 | 阅读 https://spontaneous-valkyrie-4e4229.netlify.app/llm-app-lesson 与《LLM应用设计-实验指导书》《LLM应用设计-项目报告(1).doc》，在我的四级项目 youpume 文件夹中完成此任务，先列出我的项目有的东西和要添加的内容 | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 09:47 | 分析 D:/univercity/weB Dseign/youpume 项目现有结构与代码风格，列出已有资产与实验指导书要求的差距，输出到项目记忆 | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 09:50 | 在 youpume 下创建 backend/ 与 frontend/ 目录，搭建 Express 中间层：server.js 统一 {code,msg,data} 响应、跨域、静态托管、日志，端口 8904；routes/ai.js、routes/knowledge.js、routes/session.js；services/llm.js、prompt.js、context.js、rag.js、structured.js；前端只使用原生三件套，复用 base.css 设计变量与 common.js | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 09:52 | 编写 backend/db/schema.sql：建 zjh_ai_session、zjh_ai_message、zjh_kb_document、zjh_kb_chunk、zjh_review_result、zjh_ai_platform 六张表，表名字段名以 zjh_ 开头，每张表插入不少于 8 条真实业务测试数据，并同步生成 backend/yuan_database.md | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 09:55 | 编写 frontend 四个页面：index.html AI 导航页、ai-chat.html 多轮聊天页（Enter 发送、Shift+Enter 换行、加载状态、Markdown 与代码块渲染、会话增删改查、Token 计量）、ai-knowledge.html 知识库上传与问答页、ai-review.html 评论情感分类页；配套 css/ai.css 与 js/ai-common.js、ai-chat.js、ai-knowledge.js、ai-review.js | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 09:58 | 编写各场景 system prompt 到 backend/services/prompt.js：曲谱助手、在线客服人设（只答营业时间/退换货/配送范围三类问题）、评论情感分类（含 JSON 结构与少样本示例）、RAG 问答、历史压缩摘要；要求提示词遵循角色+任务+输入+约束+输出格式五段式 | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 10:00 | 实现 backend/services/structured.js：JSON 提取（兼容 Markdown 代码块围栏）、字段与类型校验、归一化补齐、失败自动重试 2 次、本地情感词典兜底；并落库到 zjh_review_result | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 10:02 | 实现 backend/services/context.js 上下文管理：保留最近 4 轮原文，超出 4000 Token 预算时把早期对话交给大模型压缩为 150 字摘要，摘要写回会话表；实现 backend/services/rag.js：文件解析、320 字切分带 60 字重叠、关键词向量化入库、Top-K 检索 | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 10:05 | 编写 backend/yuan_interface.md 接口文档（18 个接口，含请求参数与响应 JSON 示例）与项目根目录 agents.md 工程规范（目录结构、命名约定、记录文件、响应格式、错误码映射、安全红线、模型平台对照表） | CodeBuddy (Tencent Hunyuan Hy)

2026-12-03 10:08 | 启动后端并实测三条链路：/api/ai/platforms 平台列表、/api/ai/chat 聊天、/api/ai/review 情感分类；发现 Mock 模式下情感分类首次触发重试，改为在 llm.js 中按 system 提示词是否含 sentiment 字段直接返回合法 JSON | CodeBuddy (Tencent Hunyuan Hy)

2026-12-07 14:41 | 将 youpume 的 yuanlei_prompt.md 改名为 zjh_prompt.md；参照 https://spontaneous-valkyrie-4e4229.netlify.app/fullstack-init-lesson 的规则要求，把提示词、接口、数据库、规则四类记录文件统一为 zjh_ 前缀并更新内容：端口固定 8904、命名一律 zjh_、与 web design 的 AGENTS.md 明确区分；同时统一 AI 页面样式类前缀为 zjh_ai_ | WorkBuddy (DeepSeek-V4.1-Flash)

---

2026-12-07 15:10 | 参照 5 张 App 真机截图（分类 / 收藏 / 我的 / 个人主页 / 个人信息）再次优化页面：分类页改为推荐/分类+求谱+艺人 chips+艺人卡片流；收藏页改为今日练琴圆环+本月坚持天数+纯文字列表+⋮操作面板；我的页改白底+浅粉会员卡+细线图标；个人主页改 Pu 统计与有声/无声/指弹 Tab；新增个人信息页（头像轮换、资料编辑校验、账号管理、注销确认），同步更新 data/user.json、data/practice.json 与 README | DeepSeek-V4.1-Flash

---

2026-12-07 18:30 | 先把三级项目的前后端代码补齐：新增 7 张 zjh_ 业务表与 data/*.json 种子导入；实现注册登录（scrypt 密码 + 7 天令牌）与后台鉴权中间件；提供曲谱增删改查/上下架、用户禁用删除、动态隐藏置顶删除、谱豆流水分页与统计接口；前端 common.js 增加接口探测与静态回退，新增注册页、登录双模式、我的页登录/游客两态；后台改为令牌登录闸门 + Canvas 柱状/折线/环形图表 + 四个表格分页 CRUD；补收藏心跳、列表淡入、骨架屏三组动画与全部页面头注释；同步接口/数据库文档 | DeepSeek-V4.1-Flash

---

2026-12-10 13:25 | 按 5 张有谱么真机截图（发现 / 收藏 / 搜索 / 谱豆 / 我的）与《高级网页设计I 三级项目实验指导书》优化主要页面和后端：整体配色由暖米色迁移为冷白灰（页面 #f5f6f8、卡片 #fff、主红 #e8503f、中性灰文字），首页卡片重构为「大标题+歌手 / 谱型·调 / 浅粉曲谱预览（和弦图+六线谱+简谱+歌词）/ 作者+评分+评论数 / 本歌曲共有 N 曲谱 / 三版本卡」；搜索页改为灰底白胶囊输入框、白色圆角 chips、清除记录文案，并接入后端搜索接口；收藏页副标题改显示上传者；谱豆页封面水印图标放大、任务按钮改灰底；后端新增 GET /api/search（曲名/歌手/上传者/谱型模糊匹配 + 分页），统一响应补 message 字段（兼容 msg），修复 mysql2 3.26 本地连接的 allowPublicKeyRetrieval 报错 | WorkBuddy (DeepSeek-V4.1-Flash)

---

2026-12-10 14:05 | 按 4 张有谱么真机截图重做登录注册与个人信息页，并补齐服务端：登录入口改微信一键授权（粉紫柔光背景 + 头像昵称 + 绿色按钮 + 底部手机/Apple/QQ 圆形入口），新增「手机、邮箱登录」页（左对齐大标题、白色胶囊输入框、下一步按钮禁用态浅粉）与「创建账号」页（验证码输入 + 内嵌发送验证码按钮 + 60 秒倒计时，`?mode=login` 复用为验证码登录），保留账号密码登录作为管理员入口；个人信息页改为无「更多」按钮、浅底白卡、头像网格选择、设备列表与绑定状态；后端新增 `POST /api/auth/exists|send-code|login-code|wechat`、`GET|PUT /api/me/profile`、`GET /api/me/devices`、`DELETE /api/me`，`zjh_user` 补 location/gender/bio/wechat_openid/last_login_at 五个字段，新增 `zjh_verify_code` 表（共 14 张表），迁移语句抽到 `db/migrations.js` 供启动与初始化共用 | WorkBuddy (DeepSeek-V4.1-Flash)
2026-12-10 14:05 | 对照《高级网页设计I 三级项目实验指导书》（20 项评分标准 + 附录 B 提交清单）与《三级项目报告2026》模板，逐项检查 youpume 项目是否达标：后台三个实体是否都有增删改查与搜索分页、文件头注释是否含姓名学号时间、全站是否统一一个姓名全拼 CSS、是否缺少数据库导出 SQL、记录文件是否都在根目录；缺什么补什么，最后给报告写作指引，先不填代码 | DeepSeek-V4.1-Flash

---

## 本轮产出与修改（2026-12-10，对应上一条提示词）

| 修改项 | 涉及文件 | 验收方式 |
| --- | --- | --- |
| 后台用户实体补齐「新增 / 编辑」 | `backend/routes/business.js`、`js/admin.js`、`admin.html`、`css/admin.css` | 后台用户页新增「+ 新增用户」与「编辑」按钮，实测建号、改昵称与练琴时长、删除全部 200 |
| 后台动态实体补齐「新增 / 编辑」 | 同上 | 新增动态后用搜索框能查到，编辑正文后列表即时刷新 |
| 后台谱豆实体补齐「搜索 / 新增 / 编辑 / 删除」 | 同上（`GET/POST/PUT/DELETE /api/admin/beans`） | `keyword=练琴` 命中 3 条；补发 +20 后可改数量与状态、可删除 |
| 接口文档补 8 个接口与实体矩阵 | `zjh_interface.md` | 总览表由 45 条扩到 53 条，新增第 46–53 节与附录对照表 |
| 记录文件归位到根目录 | `zjh_interface.md`、`zjh_database.md`（原在 `backend/`） | 根目录同时存在提示词/接口/数据库三份记录文件 |
| 补数据库导出 SQL | `backend/db/export-sql.js`、`backend/package.json` | `npm run export-sql` 生成 `24001010904-张敬恒.sql`（14 表 344 行），在临时库重建校验通过 |
| 文件头注释补「时间」 | `css/admin.css`、`js/song.js` 等 8 个文件 | 全站 HTML/CSS/JS 头部均含姓名 + 学号 + 时间 |
| 全站统一姓名全拼 CSS | 新增 `css/zhangjingheng.css`，`song.css`/`admin.css` 改名 | 18 个前台页面只引用 `css/zhangjingheng.css`，其余样式文件以姓名全拼开头 |
| 鉴权中间件响应补 message 字段 | `backend/services/auth.js` | 401/403 响应同时含 `message` 与 `msg`，与统一响应格式一致 |

2026-12-10 14:27 | 我所课堂记录的代码模块的结构，把我的代码进行分类，进行重组。把大小模块的代码模块优化。（附 5 张课堂 IDE 截图：backend 下 scripts / services / utils / config / controllers / middleware / models / routes 分层，frontend 下 css / images / js / 页面，routes/gj_api.js 统一聚合路由，.env 集中配置） | DeepSeek-V4.1-Flash

---

## 本轮产出与修改（2026-12-10，对应上一条提示词）

| 修改项 | 处理方式 | 涉及文件 |
| --- | --- | --- |
| 前端统一收口 | 19 个页面 + css / js / data / assets 全部迁入 `frontend/`，页面内相对路径不变，AI 页面原先的 `../` 引用改为同级 | `frontend/**` |
| AI 导航页改名 | 原 `frontend/index.html` 与首页同名，改为 `ai.html`，返回链接指向真正首页 | `frontend/ai.html` |
| 后端入口瘦身 | 原 132 行 `server.js` 只保留装配逻辑，日志 / 404 / 异常拆成中间件 | `backend/app.js`、`middleware/requestLog.js`、`middleware/error.js` |
| 配置层独立 | 端口与目录常量、连接池、建表与迁移从 `db/` 提到 `config/` | `config/index.js`、`config/db.js` |
| 路由按域拆分 | 原 1154 行 `routes/business.js` 拆成 content / auth / admin 三个路由文件 + `routes/index.js` 总入口 | `routes/*.js` |
| 控制器按实体拆分 | 每个实体一个小文件，只做校验与响应 | `controllers/*.js`（7 个） |
| SQL 下沉到模型 | 8 个 `*Model.js`，一表一文件；控制器不再出现 `db.query` | `models/*.js` |
| 鉴权职责分离 | 密码与令牌留在 services，`requireAuth / requireAdmin` 移到 middleware | `services/auth.js`、`middleware/auth.js` |
| 工具函数收敛 | `ok / fail`、分页、文本截断、账号脱敏从业务文件移到 utils | `utils/response.js`、`utils/helper.js` |
| 运维脚本归位 | 初始化、种子、导出、迁移、建表 SQL 统一放 `scripts/`，npm 脚本同步改路径 | `scripts/*.js`、`package.json` |
| 导出文件落项目内 | 导出 SQL 从上一级目录改为项目根目录，重新导出 14 表 343 行并重建校验 | `24001010904-张敬恒.sql` |
| 回归验证 | 53 个接口逐条实测（前台 7 + 后台四实体增删改查 + 账号五条链路），23 个页面 0 控制台错误、0 资源 404 | — |

2026-12-10 16:35 | 「我的」页底部加一行「AI 曲谱助手」，能够在我的软件内部进入此模块 | DeepSeek-V4.1-Flash

说明：原「我的」页与首页各有一个 AI 入口，但 href 仍写着重组前的 `frontend/index.html`（已不存在，点击 404）。改为 `ai.html`，入口名按截图改为「AI 曲谱助手」，AI 三个子页的返回按钮同步指向 `ai.html`。

2026-12-10 16:35 | 「我的」页底部加一行「AI 曲谱助手」，能够在我的软件内部进入此模块 | DeepSeek-V4.1-Flash

说明：原「我的」页与首页各有一个 AI 入口，但 href 仍写着重组前的 `frontend/index.html`（已不存在，点击 404）。改为 `ai.html`，入口名按截图改为「AI 曲谱助手」，AI 三个子页的返回按钮同步指向 `ai.html`。
