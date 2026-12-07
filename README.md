# 有谱么 APP 一比一复刻

> 高级网页设计 I 期末作品 · 张敬恒 · 24001010904
> 仿「有谱么」（yoopu.me）智能乐谱 App 制作的移动端网站，纯原生 HTML / CSS / JavaScript 实现。
> 四级项目在此基础上新增 **LLM 应用设计模块**：Node.js + Express 中间层接入大模型 API，
> 实现多轮对话、知识库问答（RAG）与评论情感分类（Harness Engineering）。

## 零、LLM 应用设计模块（四级项目）

> 目录：`backend/`（Express 中间层）+ `frontend/`（AI 页面）　端口：**8904**（学号后三位 904）

### 0.1 功能总览

| 模块 | 页面 | 能力 |
| --- | --- | --- |
| AI 智能中心 | `frontend/index.html` | 服务状态检测、模型平台切换、统一导航入口 |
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

- **API Key 只存放在 `backend/.env`**，前端源码、`zjh_AGENTS.md`、Git 提交记录中均无密钥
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
mysql -uroot -p --default-character-set=utf8mb4 < backend/db/schema.sql
```

该脚本创建 6 张表（`zjh_ai_session`、`zjh_ai_message`、`zjh_kb_document`、`zjh_kb_chunk`、
`zjh_review_result`、`zjh_ai_platform`），并为每张表插入不少于 8 条真实业务测试数据。
后端启动时也会自动执行建表语句（幂等），但测试数据需通过上述方式导入。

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
 AI 导航页  : http://localhost:8904/frontend/index.html
============================================================
```

访问地址：

| 地址 | 说明 |
| --- | --- |
| `http://localhost:8904/index.html` | 有谱么首页（三级项目 15 个页面） |
| `http://localhost:8904/mine.html` | 我的页面（含「AI 智能中心」入口） |
| `http://localhost:8904/frontend/index.html` | AI 智能中心（推荐入口） |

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
| `AGENTS.md` | 规则入口：指向 `zjh_AGENTS.md`，供 AI 工具自动读取 |
| `zjh_AGENTS.md` | 本项目的工程规范：目录结构、命名约定（zjh_ 前缀）、记录文件、响应格式、错误码映射、安全红线 |
| `zjh_prompt.md` | 提示词记录：`时间 \| 提示词全文 \| 大模型名称` |
| `backend/zjh_interface.md` | 接口文档：18 个接口，含路径、方法、请求参数与响应 JSON 示例 |
| `backend/zjh_database.md` | 数据库文档：建表 SQL + 每表 ≥8 条测试数据，可据此完整重建数据库 |

---

## 一、项目介绍

「有谱么」是一款面向吉他、尤克里里、钢琴爱好者的智能曲谱 App。本项目一比一复刻其核心体验：
随身曲谱书、海量曲谱检索、智能曲谱排版（和弦与歌词对齐）、一键转调、变调夹、自动滚屏、
节拍器、练琴打卡领谱豆、谱友社区等，并以网站形式完整呈现（桌面端呈现手机外壳，移动端自动全屏）。

## 二、页面结构（15 个页面）

> 第二轮按「有谱么」App 真实截图精修：底部导航为 **发现 / 收藏 / 搜索（红色圆形大按钮）/ 谱豆 / 我**，
> 搜索页、社区页、练琴记录页、个人主页为推入页（无底部导航），我的页昵称按题目要求设为 **zjh**，
> 全站状态栏按截图升级为「实时时间 + 灵动岛（头像 + 绿点）+ 信号电量」样式。

| 页面 | 文件 | 类型 | 内容 |
| --- | --- | --- | --- |
| 首页·发现 | `index.html` | 一级页面 | 推荐/分类顶部切换、歌曲分组三列曲谱版本卡（含上传者头像与收藏数）、热门歌手横滑、分类 Tab 艺人列表（艺人/热门/新手/指弹/古典/古风 chips + 艺人卡片）、求谱入口 |
| 曲谱详情 | `song.html` | 三级内容页 | 曲谱信息、一键转调、变调夹、拍速、名称显示（名称/图示/级数）、段落进度、自动滚屏、收藏、练琴计时、最近浏览记录 |
| 排行榜 | `ranking.html` | 二级栏目页 | 热门曲谱榜、练琴榜、收藏榜 |
| 曲谱分类 | `category.html` | 二级栏目页 | 乐器类型筛选、曲谱列表、和弦查询（本地 SVG 指板图） |
| 搜索 | `search.html` | 三级推入页 | 返回+搜索框头部、搜索历史、热门搜索 chips、防抖实时检索（无 TabBar） |
| 社区 | `community.html` | 二级推入页 | 由发现页「求谱」进入，推荐/最新/求谱话题、动态流、点赞、关联曲谱（无 TabBar） |
| 动态详情 | `post.html` | 三级内容页 | 动态正文、评论列表、发表评论 |
| 我的收藏 | `favorite.html` | Tab 页 | 练琴统计圆环（本周分钟/本月天数，点击进入练琴记录）、曲谱/谱单/最近浏览三选项卡、管理模式、排序、下拉刷新、右下 + 按钮 |
| 练琴记录 | `practice.html` | 二级推入页 | 2026年10月+上个月/下个月切换、当日练琴/每日目标/当月累计/练琴榜统计卡、打卡日历（打卡日红圈、今天虚线圈）、练习排名（无 TabBar） |
| 谱豆 | `pudou.html` | Tab 页 | 0 谱豆余额+充值、赚取谱豆（每日练琴打卡/制作曲谱）、使用谱豆商品卡（30天会员 100 / 50元现金红包 1000 / 500元现金红包 10000） |
| 我的 | `mine.html` | Tab 页 | 昵称 zjh、我的个人页（跳转个人主页）、头像+✎个人信息、红色 VIP 横幅、乐器-吉他⇅/黑夜模式-自动⇅、客服与帮助/系统通知(未读红点)/和弦查询/有谱榜/有谱么电脑版/关于、隐私设置/退出登录 |
| 我的个人页 | `profile.html` | 二级推入页 | 恒星/地球资料、Pu龄统计（1.5年 Pu龄/Pu主榜/原创/被收藏）、全部/六线谱/和弦谱/指弹谱作品 Tab、卡通空态（无 TabBar） |
| 登录 | `login.html` | 入口页 | 手机/邮箱登录、验证码倒计时、协议校验、游客模式 |
| 节拍器 | `metronome.html` | 工具页 | Web Audio 节拍器、BPM/拍号/重音、点击测速、节奏预设 |
| 后台管理 | `admin.html` | 管理页 | 数据概览、曲谱/用户/社区/谱豆管理（桌面端布局），经「我的」页底部版本文字隐藏进入 |

## 三、技术架构

```
youpume/
├── index.html 等 15 个页面        # 纯原生 HTML5，语义化标签
├── css/
│   ├── base.css                   # 设计变量、手机外壳、状态栏（灵动岛）、TabBar、通用组件
│   ├── pages.css                  # 各业务页面样式
│   ├── song.css                   # 曲谱详情页（和弦排版、控制条、滚屏）
│   └── admin.css                  # 后台管理页
├── js/
│   ├── common.js                  # SVG 图标库、fetch 接口封装、Toast、本地存储、状态栏时钟、和弦指板图渲染
│   └── 各页面脚本                  # 每页独立 IIFE，函数命名语义化
├── data/
│   ├── songs.json                 # 16 首曲谱（段落/和弦/歌词结构化数据，含 scoreVersions 上传者版本数据）
│   ├── banners.json               # 轮播图接口
│   ├── categories.json            # 乐器分类 + 常用和弦指法
│   ├── ranking.json               # 三类榜单接口
│   ├── community.json             # 社区动态接口
│   ├── artists.json               # 热门歌手接口（艺人分类 chips 分组 + 周杰伦 630 歌曲 · 4185 曲谱等）
│   ├── practice.json              # 练琴记录接口（当月 52 分钟、打卡日、练习排名）
│   └── user.json                  # 用户资料（昵称 zjh）/练琴记录/谱豆流水接口
├── assets/
│   └── images/                    # 本地 SVG：logo、8 张封面、6 个头像（均不含文字）
└── README.md
```

**技术要点**

- 零依赖：不适用任何第三方 CSS / JS 库（无 Bootstrap / jQuery / Vue / React / Tailwind），无 CDN、无网络字体、无网络图片；
- 图标全部为手绘 SVG（`common.js` 内置图标库 + `<use>` 引用），封面/头像为本地 SVG 插画；
- 数据层使用「本地 mock 接口」：`data/*.json` 经 `fetch()` 访问，共 7 处接口（发现页、曲谱详情、排行榜、分类、搜索、社区、我的/谱豆、后台管理）；
- 布局未使用 `<table>`，后台管理表格使用 div + CSS Grid 实现；
- 命名规范：布局选择器统一 `zhangjingheng_` 前缀（如 `zhangjingheng_tabbar`），所有文件注释含完整学号姓名，页面 `<title>` 含学号姓名。

## 四、JavaScript 效果清单（共 14 项）

1. 发现页「推荐 / 分类」顶部选项卡切换 + 歌曲分组卡片流渲染
2. 曲谱版本卡：三列网格、上传者头像、收藏数/评分、点击进入曲谱详情
3. 热门歌手横滑区：横向滚动 + 歌曲/曲谱统计
4. 分类 Tab 艺人列表：艺人/热门/新手/指弹/古典/古风 chips 切换 + 艺人卡片（按曲谱数降序）
5. 搜索：输入防抖 200ms 实时检索 + 关键词高亮 + 搜索历史持久化
6. 一键转调：±6 半音，和弦按十二平均律实时重算
7. 名称显示三模式：名称 / 图示（本地 SVG 和弦指板图，含自动横按绘制）/ 级数（按大调音阶计算罗马数字级数）
8. 自动滚屏：三档速度、rAF 帧精确控制、到底自动停止
9. 收藏：localStorage 持久化，收藏夹实时同步；最近浏览自动记录
10. 收藏页：练琴统计圆环（SVG stroke-dashoffset）、曲谱/谱单/最近浏览切换、管理模式、排序、下拉刷新
11. 练琴记录页：上个月/下个月日历翻页、打卡日红圈、今天虚线圈、练习排名
12. 节拍器：Web Audio API 实时合成节拍音（无音频文件）、精准调度、点击测速
13. 练琴计时：计时累计写入本地存储，可兑换谱豆
14. 谱豆页：充值入口、赚谱豆任务跳转、商品卡兑换（余额校验）
15. 个人主页：作品分类 Tab 切换、空态提示
16. 登录：账号格式校验、验证码 60s 倒计时、协议勾选校验、登录态持久化
17. 设置开关 / 乐器与黑夜模式循环切换 / 社区点赞 / 评论发表等本地状态交互，配套 Toast 轻提示
18. 状态栏灵动岛：实时时钟 + 头像 + 绿点 + 信号电量（与 App 截图一致）

## 五、安装运行指南

本项目为纯静态站点，无需安装依赖。本目录是独立仓库，与课堂实践主站 `web design` 同级，不随主站一起构建部署。

**方式一：直接打开（部分功能受限）**
双击 `index.html` 即可浏览界面。但因浏览器安全策略，`fetch` 读取本地 JSON 在 `file://` 协议下会被拦截，
数据接口页面（首页列表、曲谱详情等）会提示「请通过本地服务器打开」。

**方式二：本地服务器（推荐，功能完整）**

```bash
# Python 3（在 youpume 的上级目录执行；也可直接进入本目录后运行 python -m http.server 8080）
cd youpume
python -m http.server 8080

# 或 Node.js（同样在上级目录执行）
npx serve youpume
```

浏览器访问 <http://localhost:8080/index.html>。

**方式三：部署到 Gitee Pages**

```bash
git init
git add .
git commit -m "feat: 有谱么 APP 一比一复刻 · 张敬恒 24001010904"
git remote add origin https://gitee.com/<你的账号>/<仓库名>.git
git push -u origin master
```

在 Gitee 仓库「服务 → Gitee Pages」中开启即可在线访问。

## 六、目录与命名规范说明

- 首页统一为 `index.html`，图片统一置于 `assets/images/`，无中文目录与中文文件名；
- 布局选择器以姓名拼音 `zhangjingheng_` 开头（如 `zhangjingheng_phone`、`zhangjingheng_tabbar`、`zhangjingheng_songsec`）；
- 每个 CSS / JS 文件头部注释均包含完整学号与姓名，每个页面 `<title>` 亦包含学号姓名；
- 所有图片为本地 SVG，不含任何文字，避免「带文字的图」违规；
- **LLM 模块新增类名**以 `zjh_ai_` 开头（短类 `zjh_ai_`），后端变量、函数与数据库表名以 `zjh_` 开头。

## 七、已知限制（演示版）

- 调音器需麦克风权限，演示版未开放（点击有提示）；
- 打印、会员功能为提示性演示，不产生真实扣费；
- 登录为演示登录（任意 6 位验证码），数据仅存于浏览器 localStorage。
