# 接口文档 · 有谱么 LLM 应用设计

> 姓名：张敬恒 | 学号：24001010904 | 课程：高级网页设计 I
> 维护方式：每次创建或修改接口后追加一条，禁止覆盖历史记录
> 基地址：`http://localhost:8904`　统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`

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
