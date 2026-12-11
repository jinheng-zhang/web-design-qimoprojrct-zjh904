# 接口文档 · 有谱么 LLM 应用设计

> 姓名：张敬恒 | 学号：24001010904 | 课程：高级网页设计 I
> 维护方式：每次创建或修改接口后追加一条，禁止覆盖历史记录
> 基地址：`http://localhost:8904`
> 统一响应格式：`{ "code": 0, "message": "提示信息", "data": {} }`（同时保留 `msg` 字段兼容旧前端）

---

## 接口清单总览

| 序号 | 路径 | 方法 | 说明 |
| --- | --- | --- | --- |
| 1 | `/api/health` | GET | 健康检查（后端状态、模型、数据库） |
| 2 | `/api/ai/platforms` | GET | 获取可用模型平台列表 |
| 3 | `/api/ai/chat` | POST | AI 聊天（多轮对话 + 上下文压缩） |
| 4 | `/api/ai/chat/stream` | POST | 流式聊天（SSE 增量推送） |
| 5 | `/api/ai/rag` | POST | 知识库问答（RAG，带引用来源） |
| 6 | `/api/ai/review` | POST | 评论情感分类（结构化 JSON 输出） |
| 7 | `/api/ai/review/list` | GET | 查询历史分析结果 |
| 8 | `/api/ai/compare` | POST | 提示词对比实验 |
| 9 | `/api/knowledge/upload` | POST | 知识库文件上传 |
| 10 | `/api/knowledge/documents` | GET | 知识库文档列表 |
| 11 | `/api/knowledge/documents/:id` | DELETE | 删除知识库文档 |
| 12 | `/api/knowledge/search` | POST | 检索测试（不调模型） |
| 13 | `/api/session/` | GET | 会话列表 |
| 14 | `/api/session/` | POST | 新建会话 |
| 15 | `/api/session/:id` | PATCH | 重命名会话 |
| 16 | `/api/session/:id` | DELETE | 删除会话 |
| 17 | `/api/session/:id/messages` | GET | 回放历史消息 |
| 18 | `/api/session/:id/compress` | POST | 手动触发历史压缩 |
| 19 | `/api/songs` | GET | 曲谱列表（关键词、类型、分页，仅上架） |
| 20 | `/api/songs/:id` | GET | 曲谱详情（含段落谱面） |
| 21 | `/api/posts` | GET | 社区动态列表（含评论） |
| 22 | `/api/posts/:id` | GET | 单条动态详情 |
| 23 | `/api/categories` 等 | GET | 分类/歌手/轮播/榜单/资料/练琴结构数据 |
| 24 | `/api/auth/register` | POST | 注册并下发令牌 |
| 25 | `/api/auth/login` | POST | 登录并下发令牌 |
| 26 | `/api/auth/me` | GET | 当前登录用户 |
| 27 | `/api/auth/logout` | POST | 注销令牌 |
| 28 | `/api/admin/stats` | GET | 后台统计卡片与图表数据 |
| 29 | `/api/admin/songs` | GET/POST | 曲谱分页查询 / 新增 |
| 30 | `/api/admin/songs/:id` | PUT/DELETE | 编辑 / 删除曲谱 |
| 31 | `/api/admin/songs/:id/status` | PATCH | 上架 / 下架 |
| 32 | `/api/admin/users` | GET | 用户分页查询 |
| 33 | `/api/admin/users/:id/status` | PATCH | 启用 / 禁用用户 |
| 34 | `/api/admin/users/:id` | DELETE | 删除用户 |
| 35 | `/api/admin/posts` | GET | 动态分页查询 |
| 36 | `/api/admin/posts/:id` | PATCH/DELETE | 隐藏、置顶 / 删除 |
| 37 | `/api/admin/beans` | GET | 谱豆流水分页 |
| 38 | `/api/search` | GET | 关键词搜索（曲名 / 歌手 / 上传者 / 谱型，分页） |
| 39 | `/api/auth/exists` | POST | 判断手机号 / 邮箱是否已注册 |
| 40 | `/api/auth/send-code` | POST | 发送验证码（演示环境直接返回验证码） |
| 41 | `/api/auth/login-code` | POST | 验证码校验：已注册即登录，未注册自动建号 |
| 42 | `/api/auth/wechat` | POST | 微信一键登录（模拟 openid，复用同一账号） |
| 43 | `/api/me/profile` | GET/PUT | 读取 / 保存当前用户资料 |
| 44 | `/api/me/devices` | GET | 当前登录设备列表 |
| 45 | `/api/me` | DELETE | 注销当前账号 |
| 46 | `/api/admin/users` | POST | 后台新增用户 |
| 47 | `/api/admin/users/:id` | PUT | 后台编辑用户（含重置密码） |
| 48 | `/api/admin/posts` | POST | 后台新增动态 |
| 49 | `/api/admin/posts/:id` | PUT | 后台编辑动态正文/话题/计数 |
| 50 | `/api/admin/beans` | GET | 谱豆流水列表（支持 keyword 搜索） |
| 51 | `/api/admin/beans` | POST | 后台新增谱豆流水（发放/扣减） |
| 52 | `/api/admin/beans/:id` | PUT | 编辑谱豆流水 |
| 53 | `/api/admin/beans/:id` | DELETE | 删除谱豆流水 |

---

## 1. 健康检查

`GET /api/health`

请求参数：无

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "service": "youpume-llm-backend",
    "platform": "siliconflow",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "mocked": false,
    "db": "connected",
    "time": "2026-12-03T02:10:00.000Z"
  }
}
```

修改时间：2026-12-03

---

## 2. 获取模型平台列表

`GET /api/ai/platforms`

请求参数：无

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "platforms": [
      {
        "code": "siliconflow",
        "name": "硅基流动 SiliconFlow",
        "model": "deepseek-ai/DeepSeek-V4-Flash",
        "baseUrl": "https://api.siliconflow.cn/v1",
        "ready": true
      },
      {
        "code": "qiniu",
        "name": "七牛云 AI 推理",
        "model": "qiniu/conatus-free",
        "baseUrl": "https://api.qnaigc.com/v1",
        "ready": false
      }
    ],
    "current": {
      "code": "siliconflow",
      "name": "硅基流动 SiliconFlow",
      "baseUrl": "https://api.siliconflow.cn/v1",
      "model": "deepseek-ai/DeepSeek-V4-Flash",
      "apiKey": "",
      "mock": false
    },
    "contextBudget": 4000,
    "keepRounds": 4
  }
}
```

说明：响应中不含任何真实 API Key，`current.apiKey` 恒为空串。
修改时间：2026-12-03

---

## 3. AI 聊天

`POST /api/ai/chat`

请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `message` | string | 是 | 用户本轮输入，最长 2000 字 |
| `sessionId` | number | 否 | 会话 ID；首次传空则自动新建 |
| `platform` | string | 否 | `siliconflow` / `qiniu`，缺省用 .env 默认平台 |
| `persona` | string | 否 | `assistant`（默认）/ `service`（在线客服人设） |

请求示例：

```json
{
  "message": "C 调音阶在吉他上怎么按？",
  "sessionId": 1,
  "platform": "siliconflow",
  "persona": "assistant"
}
```

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "reply": "C 大调音阶在吉他上从 6 弦 3 品开始，依次 3-5-7-8-10-12-10-8……",
    "sessionId": 1,
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "platform": "siliconflow",
    "mocked": false,
    "usage": { "tokens": 312, "budget": 4000, "percent": 8 },
    "promptPreview": ["system: 你是「有谱么」App 内的曲谱 AI 助手……", "user: C 调音阶在吉他上怎么按？"]
  }
}
```

失败响应：

```json
{ "code": 5001, "msg": "API Key 无效或未正确携带 Bearer 头，请检查 backend/.env 中的配置", "data": null }
```

修改时间：2026-12-03

---

## 4. 流式聊天

`POST /api/ai/chat/stream`

请求参数：同 `/api/ai/chat` 的 `message` 与 `platform`

响应类型：`text/event-stream; charset=utf-8`

SSE 事件格式：

```
event: message
data: {"delta":"C 大调音阶"}

event: done
data: {"finish":"stop"}
```

错误事件：

```
event: error
data: {"msg":"大模型响应超时"}
```

修改时间：2026-12-03

---

## 5. 知识库问答（RAG）

`POST /api/ai/rag`

请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `question` | string | 是 | 用户问题 |
| `topK` | number | 否 | 检索片段数，默认 3 |
| `platform` | string | 否 | 模型平台 |

请求示例：

```json
{ "question": "常用和弦有哪些？", "topK": 3 }
```

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "answer": "常用和弦包括 C（x32010）、G（320003）、D（xx0232）……[1]",
    "citations": [
      {
        "index": 1,
        "filename": "吉他常用和弦速查表.txt",
        "chunkIndex": 0,
        "snippet": "常用和弦：C = x32010，G = 320003，D = xx0232……",
        "score": 6
      }
    ],
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "platform": "siliconflow",
    "mocked": false
  }
}
```

修改时间：2026-12-03

---

## 6. 评论情感分类

`POST /api/ai/review`

请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `text` | string | 是 | 待分析评论，最长 1000 字 |
| `platform` | string | 否 | 模型平台 |

请求示例：

```json
{ "text": "曲谱排版很清晰，转调后歌词也对得上，好用！" }
```

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "result": {
      "sentiment": "positive",
      "confidence": 0.95,
      "aspects": ["排版", "转调", "歌词"],
      "entities": [],
      "summary": "排版清晰、转调准确，曲谱很好用。",
      "need_review": false
    },
    "retryCount": 0,
    "rawOutput": "{\"sentiment\":\"positive\",...}",
    "mocked": false,
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "platform": "siliconflow"
  }
}
```

字段说明（JSON Schema）：

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `sentiment` | string | `positive` / `neutral` / `negative` |
| `confidence` | number | 0 ~ 1，低于 0.6 时强制 `need_review = true` |
| `aspects` | string[] | 最多 3 个维度 |
| `entities` | object[] | `{ name: string, type: brand/product/feature/person }` |
| `summary` | string | 一句话中文摘要，不超过 60 字 |
| `need_review` | boolean | 是否需要人工复核 |

修改时间：2026-12-03

---

## 7. 查询历史分析结果

`GET /api/ai/review/list?limit=20`

请求参数：`limit`（number，默认 20）

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 1,
        "source_text": "曲谱排版很清晰，转调后歌词也对得上，好用！",
        "sentiment": "positive",
        "confidence": 0.95,
        "aspects": "排版,转调,歌词",
        "entities": "[]",
        "summary": "排版清晰、转调准确，曲谱很好用。",
        "need_review": 0,
        "retry_count": 0,
        "created_at": "2026-12-03 10:20:00"
      }
    ]
  }
}
```

修改时间：2026-12-03

---

## 8. 提示词对比实验

`POST /api/ai/compare`

请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `question` | string | 是 | 同一个问题 |
| `platform` | string | 否 | 模型平台 |

请求示例：

```json
{ "question": "你们几点关门？" }
```

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "question": "你们几点关门？",
    "variants": [
      { "label": "通用助手", "ok": true, "content": "通常营业到晚上 9 点左右……", "tokens": 48 },
      { "label": "曲谱顾问（严格）", "ok": true, "content": "这个问题与曲谱无关……", "tokens": 22 },
      { "label": "在线客服（限三类问题）", "ok": true, "content": "本店营业时间为每天 10:00 - 22:00……", "tokens": 27 }
    ]
  }
}
```

修改时间：2026-12-03

---

## 9. 知识库文件上传

`POST /api/knowledge/upload`

请求类型：`multipart/form-data`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `file` | file | 是 | 文件字段名固定为 `file`，支持 txt/md/csv/json/pdf，≤ 5MB |
| `remark` | string | 否 | 备注 |

请求示例：

```bash
curl -X POST http://localhost:8904/api/knowledge/upload \
  -F "file=@吉他常用和弦速查表.txt" -F "remark=网页上传"
```

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 9,
    "filename": "吉他常用和弦速查表.txt",
    "charCount": 528,
    "chunkCount": 1,
    "fileSize": 528
  }
}
```

修改时间：2026-12-03

---

## 10. 知识库文档列表

`GET /api/knowledge/documents`

请求参数：无

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 9,
        "filename": "吉他常用和弦速查表.txt",
        "filetype": "txt",
        "filesize": 528,
        "char_count": 528,
        "chunk_count": 1,
        "status": "ready",
        "remark": "网页上传",
        "created_at": "2026-12-03 10:30:00"
      }
    ],
    "total": 9
  }
}
```

状态取值：`pending` 待处理 / `parsing` 解析中 / `ready` 已解析 / `failed` 解析失败

修改时间：2026-12-03

---

## 11. 删除知识库文档

`DELETE /api/knowledge/documents/:id`

请求参数：路径参数 `id`（number，文档 ID）

响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "deleted": 1 } }
```

说明：同时删除该文档的全部分块记录与磁盘上的物理文件。

修改时间：2026-12-03

---

## 12. 检索测试

`POST /api/knowledge/search`

请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `query` | string | 是 | 检索词 |
| `topK` | number | 否 | 返回条数，默认 5 |

请求示例：

```json
{ "query": "和弦", "topK": 5 }
```

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "query": "和弦",
    "list": [
      {
        "index": 1,
        "filename": "吉他常用和弦速查表.txt",
        "chunkIndex": 0,
        "content": "常用和弦：C = x32010，G = 320003……",
        "score": 6
      }
    ]
  }
}
```

说明：本接口不调用大模型，仅验证切分与关键词命中效果。

修改时间：2026-12-03

---

## 13. 会话列表

`GET /api/session/`

请求参数：无

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 1,
        "title": "C 调音阶怎么按最省力",
        "platform": "siliconflow",
        "model": "deepseek-ai/DeepSeek-V4-Flash",
        "scene": "chat",
        "message_count": 6,
        "round_count": 3,
        "created_at": "2026-12-03 09:00:00",
        "updated_at": "2026-12-03 09:12:00",
        "last_message": "C 大调音阶在吉他上从 6 弦 3 品开始……"
      }
    ],
    "total": 1,
    "dbReady": true
  }
}
```

修改时间：2026-12-03

---

## 14. 新建会话

`POST /api/session/`

请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `title` | string | 否 | 会话标题，默认「新的对话」 |
| `scene` | string | 否 | `chat` / `rag` / `review`，默认 `chat` |
| `platform` | string | 否 | 模型平台 |
| `model` | string | 否 | 模型名称 |

请求示例：

```json
{ "title": "关于变调夹的问题", "scene": "chat" }
```

响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "id": 10, "title": "关于变调夹的问题", "scene": "chat", "dbReady": true } }
```

修改时间：2026-12-03

---

## 15. 重命名会话

`PATCH /api/session/:id`

请求参数：路径参数 `id`（number）；请求体 `{"title": "新标题"}`

请求示例：

```json
{ "title": "变调夹专题" }
```

响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "id": 10, "title": "变调夹专题", "dbReady": true } }
```

修改时间：2026-12-03

---

## 16. 删除会话

`DELETE /api/session/:id`

请求参数：路径参数 `id`（number）

响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "deleted": 1, "dbReady": true } }
```

说明：同时删除该会话下的全部消息记录。

修改时间：2026-12-03

---

## 17. 回放历史消息

`GET /api/session/:id/messages`

请求参数：路径参数 `id`（number）

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      { "id": 1, "role": "user", "content": "C 调音阶怎么按？", "tokens": 14, "created_at": "2026-12-03 09:00:00" },
      { "id": 2, "role": "assistant", "content": "C 大调音阶……", "tokens": 32, "created_at": "2026-12-03 09:00:03" }
    ],
    "dbReady": true
  }
}
```

修改时间：2026-12-03

---

## 18. 手动触发历史压缩

`POST /api/session/:id/compress`

请求参数：路径参数 `id`（number）

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "summary": "用户询问吉他的 C 调音阶指法，已说明从 6 弦 3 品开始……",
    "compressedCount": 12
  }
}
```

说明：把该会话中超出「保留最近 4 轮」部分的早期消息交给大模型压缩为 150 字摘要，
摘要写回 `zjh_ai_session.summary`，后续请求以摘要替代原文，控制上下文长度。

修改时间：2026-12-03

---

---

# 第二部分 · 三级项目业务接口（2026-12-07 新增）

> 说明：以下接口服务于前台 16 个页面与后台管理，统一返回 `{ code, msg, data }`；
> 管理接口需在请求头携带 `Authorization: Bearer <token>`，普通用户访问返回 403。

## 19. 曲谱列表

`GET /api/songs?keyword=晴天&type=吉他谱&page=1&pageSize=20`

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| keyword | 否 | 曲名或歌手模糊匹配 |
| type | 否 | 曲谱类型模糊匹配 |
| page / pageSize | 否 | 默认 1 / 50，单页上限 50 |

响应：`data.hotSearch`（热搜词）+ `data.songs`（完整曲谱对象数组）+ `data.total/page/pageSize`。
仅返回 `status=1` 的上架曲谱，后台下架后前台立即消失。

修改时间：2026-12-07

---

## 20. 曲谱详情

`GET /api/songs/1`

响应 `data` 为单个曲谱对象：`id / name / artist / album / types / key / tempo / views / favors / difficulty / cover / uploader / sections / versions`。

错误：不存在时返回 `404`、`code=4041`。

修改时间：2026-12-07

---

## 21. 社区动态列表

`GET /api/posts?keyword=求谱`

响应 `data.posts`，每条包含 `id / user{name,avatar} / topic / text / likes / comments[] / time`，并按置顶、时间倒序排列。

修改时间：2026-12-07

---

## 22. 单条动态

`GET /api/posts/1`，响应 `data` 为单条动态对象（结构同上）。

修改时间：2026-12-07

---

## 23. 结构数据块

| 路径 | 对应本地文件 | 响应 data |
| --- | --- | --- |
| `GET /api/categories` | `frontend/data/categories.json` | `{ instruments[], chords[] }` |
| `GET /api/artists` | `frontend/data/artists.json` | `{ artists[], groups[] }` |
| `GET /api/banners` | `frontend/data/banners.json` | `{ banners[] }` |
| `GET /api/ranking` | `frontend/data/ranking.json` | `{ hotSongs[], practiceUsers[], collectSongs[] }` |
| `GET /api/user/profile` | `frontend/data/user.json` | `{ profile, practiceLog[], beansLog[] }` |
| `GET /api/practice` | `frontend/data/practice.json` | 练琴统计对象 |

说明：结构与本地 JSON 完全一致，因此前端 `fetchJSON()` 可在接口与静态文件之间无缝切换。

修改时间：2026-12-07

---

## 24. 注册

`POST /api/auth/register`

```json
{ "account": "13900001111", "password": "abc12345", "nickname": "琴友", "instrument": "木吉他" }
```

校验：账号需为手机号或邮箱；密码 ≥8 位且同时包含字母和数字；昵称 2–12 字。
响应：`data.token`、`data.expiresInDays`、`data.user`。

错误码：4001 账号格式、4002 密码过短、4003 密码复杂度、4090 账号已注册。

修改时间：2026-12-07

---

## 25. 登录

`POST /api/auth/login`

```json
{ "account": "admin", "password": "zjh@904" }
```

响应：`data.token`、`data.expiresInDays`（7 天）、`data.user`（含 `role`）。
错误：4011 账号或密码错误；4031 账号已禁用。

修改时间：2026-12-07

---

## 26. 当前用户

`GET /api/auth/me`，需 Bearer Token。响应 `data` 为脱敏用户信息，不含密码哈希。

修改时间：2026-12-07

---

## 27. 退出登录

`POST /api/auth/logout`，需 Bearer Token。删除令牌记录，之后同一令牌返回 401。

修改时间：2026-12-07

---

## 28. 后台统计

`GET /api/admin/stats`，需管理员令牌。

```json
{
  "code": 0,
  "data": {
    "cards": { "songs": 16, "songsOffline": 0, "users": 9, "usersDisabled": 0,
               "posts": 6, "postsHidden": 0, "favorites": 4, "practiceHours": 284 },
    "charts": {
      "topSongs": [{ "label": "成都", "value": 1580000 }],
      "typeDist": [{ "label": "吉他谱", "value": 16 }],
      "userTrend": [{ "label": "12-01", "weekday": "周二", "value": 1 }]
    }
  }
}
```

数据来源：`zjh_song / zjh_user / zjh_post / zjh_favorite` 实时聚合，图表的每个点都来自 SQL 统计。

修改时间：2026-12-07

---

## 29. 后台曲谱列表 / 新增

`GET /api/admin/songs?keyword=&status=&page=1&pageSize=8`

响应：`data.list[]`（含 `status`）、`data.total`、`data.totalPages`。

`POST /api/admin/songs`

```json
{ "name": "晴天", "artist": "周杰伦", "types": ["吉他谱","弹唱"], "key": "C",
  "tempo": 92, "views": 0, "favors": 0, "difficulty": 1,
  "cover": "assets/images/cover-1.svg", "uploader": "后台运营", "status": 1 }
```

校验：曲名必填；拍速 40–220；状态仅 0/1。新增时自动生成主歌/副歌默认段落，详情页可直接打开。

修改时间：2026-12-07

---

## 30. 编辑 / 删除曲谱

`PUT /api/admin/songs/:id`：请求体同上，未传 `status` 时保留原状态。
`DELETE /api/admin/songs/:id`：删除曲谱并清理关联收藏。

修改时间：2026-12-07

---

## 31. 曲谱上下架

`PATCH /api/admin/songs/:id/status`

```json
{ "status": 0 }
```

只改状态、不动内容；下架后前台列表不再返回该曲谱。

修改时间：2026-12-07

---

## 32. 后台用户列表

`GET /api/admin/users?keyword=&page=1&pageSize=8`

响应 `data.list[]`：`id / account / nickname / avatar / instrument / minutes / status / createdAt`，不含密码哈希。

修改时间：2026-12-07

---

## 33. 启用 / 禁用用户

`PATCH /api/admin/users/:id/status`，请求体 `{ "status": 1 }`。
禁用时同步删除该用户全部令牌，已登录会话立即失效。

修改时间：2026-12-07

---

## 34. 删除用户

`DELETE /api/admin/users/:id`，仅允许删除 `role=user` 的账号，管理员账号受保护。

修改时间：2026-12-07

---

## 35. 后台动态列表

`GET /api/admin/posts?keyword=&page=1&pageSize=8`

响应 `data.list[]`：`id / userName / topic / content / likes / comments / status / pinned / createdAt`。

修改时间：2026-12-07

---

## 36. 动态审核

`PATCH /api/admin/posts/:id`

```json
{ "status": 0, "pinned": 1 }
```

两个字段均可单独传：`status` 控制隐藏/显示，`pinned` 控制置顶/取消。
`DELETE /api/admin/posts/:id` 删除动态。

修改时间：2026-12-07

---

## 37. 谱豆流水

`GET /api/admin/beans?page=1&pageSize=8`

响应 `data.list[]`：`id / nickname / action / amount / status / createdAt`，按时间倒序。

修改时间：2026-12-07

---

## 38. 曲谱搜索（2026-12-10 新增）

`GET /api/search?kw=晴天&page=1&pageSize=20`

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| kw | 是 | 关键词，同时匹配曲名、歌手、上传者、谱型 |
| page / pageSize | 否 | 默认 1 / 20，单页上限 50 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "keyword": "晴天",
    "total": 1,
    "page": 1,
    "pageSize": 20,
    "songs": [
      {
        "id": 1, "name": "晴天", "artist": "周杰伦",
        "key": "C", "tempo": 92, "rate": 4.5, "comments": 5531,
        "types": ["吉他谱", "弹唱"], "uploader": "谱友·老吉他"
      }
    ]
  }
}
```

说明：

- 仅返回 `status=1` 的上架曲谱；排序规则为「曲名以关键词开头优先，其次按浏览量倒序」。
- 关键词为空返回 `400` / `code=4001`「请输入搜索关键词」。
- 前端 `frontend/js/search.js` 优先调用本接口，接口不可用（静态托管、`file://`）时自动回退本地 JSON 过滤，两种路径渲染结构一致。

修改时间：2026-12-10

---

## 39. 账号存在性判断（2026-12-10 新增）

`POST /api/auth/exists`

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| account | 是 | 手机号或邮箱，用于判断走登录还是走注册 |

```json
{
  "code": 0,
  "message": "账号不存在",
  "data": { "account": "15840819056", "masked": "158****9056", "exists": false, "nickname": "", "avatar": "" }
}
```

说明：手机号 / 邮箱格式不合法返回 `400` / `code=4001`；该接口只暴露「是否存在」，不返回密码等敏感信息。

---

## 40. 发送验证码

`POST /api/auth/send-code`

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| account | 是 | 手机号或邮箱 |
| scene | 否 | `login`（默认）/ `register`，仅用于记录场景 |

```json
{
  "code": 0,
  "message": "验证码已发送（演示环境直接返回，正式环境对接短信网关）",
  "data": {
    "account": "15840819056", "masked": "158****9056", "scene": "register",
    "expiresIn": 300, "resendAfter": 60, "code": "196024", "mock": true
  }
}
```

说明：

- 验证码 6 位数字、5 分钟有效，写入 `zjh_verify_code` 表，使用后立即置 `used=1`。
- 同一账号 60 秒内重复请求返回 `429` / `code=4290`。
- 课程环境没有短信网关，验证码随响应返回供页面提示；正式环境应删除 `code` 字段并接入短信 / 邮件服务。

---

## 41. 验证码登录 / 自动建号

`POST /api/auth/login-code`

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| account | 是 | 手机号或邮箱 |
| code | 是 | 6 位数字验证码 |

成功响应（未注册时会先建号，`created=true`）：

```json
{
  "code": 0,
  "message": "账号创建成功",
  "data": {
    "token": "64 位随机令牌",
    "expiresInDays": 7,
    "created": true,
    "user": { "id": 11, "account": "15840819056", "nickname": "琴友9056", "role": "user" }
  }
}
```

错误码：

| HTTP | code | 含义 |
| --- | --- | --- |
| 400 | 4005 | 验证码已过期 / 已使用，请重新获取 |
| 400 | 4006 | 验证码不正确 |
| 400 | 4007 | 验证码不是 6 位数字 |
| 403 | 4031 | 账号被禁用 |

---

## 42. 微信一键登录（模拟授权）

`POST /api/auth/wechat`

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| openid | 否 | 模拟微信 openid，默认 `wx_demo_904`，相同 openid 复用同一账号 |
| nickname | 否 | 首次授权时的昵称，默认「恒星」 |

响应结构同登录接口，额外返回 `mock: true`。首次授权会创建 `account = wx_<8 位随机>` 的账号并写入 `wechat_openid`，因此 `user.bindings.wechat = true`。

---

## 43. 我的资料

`GET /api/me/profile`（需 Bearer Token）

```json
{
  "code": 0,
  "data": {
    "id": 3, "account": "24001010904", "nickname": "Hengx1ng",
    "avatar": "assets/images/avatar-6.svg", "instrument": "木吉他",
    "location": "地球", "gender": "男", "bio": "每天练一点，慢慢来。",
    "role": "user", "status": 1, "lastLoginAt": null,
    "bindings": { "wechat": false, "phone": false, "email": false },
    "isWechatUser": false, "deviceCount": 3
  }
}
```

`PUT /api/me/profile` 可提交 `nickname / location / gender / bio / avatar / instrument` 任意子集，返回保存后的完整资料。

| 校验 | 规则 |
| --- | --- |
| nickname | 中英文、数字、下划线，2–12 位，否则 `400` / `code=4001` |
| gender | 只能是 男 / 女 / 保密，否则 `code=4008` |
| bio | 最多 200 字（超出截断） |

---

## 44. 当前登录设备

`GET /api/me/devices`（需 Bearer Token）

```json
{
  "code": 0,
  "data": {
    "count": 3,
    "list": [
      { "id": "ed93cc8a", "name": "当前设备 · 网页端", "current": true, "createdAt": "2026-12-10 13:53:06", "expiresAt": "2026-12-17 13:53:06" }
    ]
  }
}
```

说明：只统计 `expires_at > NOW()` 的令牌，当前请求携带的令牌标记为 `current=true`。

---

## 45. 注销账号

`DELETE /api/me`（需 Bearer Token）

删除顺序：令牌 → 收藏 → 用户，避免留下孤儿数据。管理员账号返回 `403` / `code=4032`（不允许自助删除）。

修改时间：2026-12-10

---

## 46. 后台新增用户（2026-12-10 新增）

`POST /api/admin/users`（需管理员 Token）

请求体：

```json
{ "account": "13900002222", "nickname": "新注册学员", "avatar": "assets/images/avatar-3.svg", "instrument": "尤克里里", "minutes": 0, "password": "", "status": 1 }
```

响应示例：

```json
{ "code": 0, "message": "用户已新增", "data": { "id": 168, "account": "13900002222", "nickname": "新注册学员" } }
```

校验规则：`account` 为 4–60 位字母/数字/`_ - @ .`，重复返回 `409 / code=4090`；`nickname` 必填；`password` 留空时使用默认 `zjh123456`，长度不足 6 位返回 `400 / code=4006`。密码以 scrypt 加盐后入库。

---

## 47. 后台编辑用户（2026-12-10 新增）

`PUT /api/admin/users/:id`（需管理员 Token）

请求体（字段均可选，只更新传入项）：

```json
{ "nickname": "新注册学员(改)", "minutes": 120, "instrument": "吉他", "status": 1, "password": "" }
```

响应示例：

```json
{ "code": 0, "message": "用户已更新", "data": { "id": 168 } }
```

说明：`status=0` 会同时清空该用户令牌；`password` 非空时重置密码（同样 scrypt 加盐）；管理员账号（`role=admin`）不受此接口影响，返回 `404 / code=4042`。

---

## 48. 后台新增动态（2026-12-10 新增）

`POST /api/admin/posts`（需管理员 Token）

请求体：

```json
{ "userName": "后台运营", "topic": "求谱", "content": "求《晴天》指弹谱，谢谢！", "likes": 0, "comments": 0, "status": 1, "pinned": 0 }
```

响应示例：

```json
{ "code": 0, "message": "动态已新增", "data": { "id": 9, "userName": "后台运营", "topic": "求谱", "content": "求《晴天》指弹谱，谢谢！" } }
```

说明：`content` 必填（≤600 字）；`status` 1 显示 / 0 隐藏；`pinned` 1 置顶。

---

## 49. 后台编辑动态（2026-12-10 新增）

`PUT /api/admin/posts/:id`（需管理员 Token）

请求体（字段均可选）：

```json
{ "content": "求《晴天》指弹谱（已补充说明）", "topic": "求谱", "likes": 12, "pinned": 1 }
```

响应示例：

```json
{ "code": 0, "message": "动态已更新", "data": { "id": 9 } }
```

说明：与 36 的 `PATCH` 区别在于可改正文、话题、作者与计数；`PATCH` 只用于隐藏/置顶开关。

---

## 50. 谱豆流水列表与搜索（2026-12-10 增强）

`GET /api/admin/beans?keyword=&page=1&pageSize=8`（需管理员 Token）

响应示例：

```json
{
  "code": 0,
  "data": {
    "list": [
      { "id": 63, "userId": 156, "nickname": "Hengx1ng", "action": "完成创建账号任务", "amount": 35, "status": "已完成", "createdAt": "2026-12-07 15:42:11" }
    ],
    "total": 8, "page": 1, "pageSize": 8, "totalPages": 1
  }
}
```

说明：`keyword` 同时匹配流水动作、用户昵称与状态。

---

## 51. 新增谱豆流水（2026-12-10 新增）

`POST /api/admin/beans`（需管理员 Token）

请求体：

```json
{ "account": "24001010904", "action": "后台补发", "amount": 50, "status": "已完成" }
```

响应示例：

```json
{ "code": 0, "message": "流水已新增", "data": { "id": 67, "userId": 156, "amount": 50 } }
```

说明：`account` 可填账号或昵称用于定位用户；`amount` 必须为非 0 整数（正数收入 / 负数支出），为 0 返回 `400 / code=4006`。

---

## 52. 编辑谱豆流水（2026-12-10 新增）

`PUT /api/admin/beans/:id`（需管理员 Token）

请求体：

```json
{ "action": "后台补发(修正)", "amount": 60, "status": "已撤销" }
```

响应示例：

```json
{ "code": 0, "message": "流水已更新", "data": { "id": 67 } }
```

---

## 53. 删除谱豆流水（2026-12-10 新增）

`DELETE /api/admin/beans/:id`（需管理员 Token）

响应示例：

```json
{ "code": 0, "message": "流水已删除", "data": { "id": 67 } }
```

流水不存在时返回 `404 / code=4044`。

---

## 附：后台实体与接口对照（2026-12-10）

| 实体 | 列表 | 搜索 | 分页 | 新增 | 编辑 | 删除 | 对应接口 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 曲谱 | √ | √ | √ | √ | √ | √ | 29 / 30 / 31 |
| 用户 | √ | √ | √ | √ | √ | √ | 32 / 46 / 47 / 33 / 34 |
| 动态 | √ | √ | √ | √ | √ | √ | 35 / 48 / 49 / 36 |
| 谱豆流水 | √ | √ | √ | √ | √ | √ | 50 / 51 / 52 / 53 |
