# 数据库文档 · 有谱么 LLM 应用设计

> 姓名：张敬恒 | 学号：24001010904 | 课程：高级网页设计 I
> 数据库：MySQL 8.0　库名：`youpume_llm`　字符集：`utf8mb4 / utf8mb4_general_ci`
> 维护方式：每次建表、改表或插入数据后按执行顺序追加，禁止覆盖历史记录
> 说明：仅凭本文件即可在新机器上完整重建数据库并跑通全部接口

## 一、环境准备

```bash
# 1. 确认 MySQL 已启动
mysql --version          # 8.0 及以上

# 2. 登录并创建数据库
mysql -uroot -p < db/schema.sql

# 3. 在 backend/.env 中配置真实凭据（密码不要写进本文件）
#    DB_HOST=127.0.0.1
#    DB_PORT=3306
#    DB_USER=root
#    DB_PASSWORD=你的密码
#    DB_NAME=youpume_llm
```

表结构与全部测试数据同时保存在 `backend/scripts/schema.sql`，直接执行该文件即可完成初始化。

## 二、表结构总览

| 表名 | 说明 | 测试数据条数 |
| --- | --- | --- |
| `zjh_ai_session` | AI 会话表 | 8 |
| `zjh_ai_message` | AI 消息表 | 16 |
| `zjh_kb_document` | 知识库文档表 | 8 |
| `zjh_kb_chunk` | 知识库分块表 | 8 |
| `zjh_review_result` | 评论情感分析结果表 | 8 |
| `zjh_ai_platform` | 模型平台配置表 | 8 |

### 三级项目业务表（2026-12-07 新增）

| 表名 | 说明 | 数据来源 | 条数 |
| --- | --- | --- | --- |
| `zjh_song` | 曲谱表，`payload` 存完整曲谱对象 | `frontend/data/songs.json` | 16 |
| `zjh_user` | 用户表，scrypt 密码哈希、角色与状态 | 榜单 + 演示账号 | 10 |
| `zjh_auth_token` | 登录令牌表，7 天过期 | 登录时写入 | 动态 |
| `zjh_post` | 社区动态表，`payload` 存评论数组 | `frontend/data/community.json` | 6 |
| `zjh_favorite` | 收藏表，用户+曲谱唯一 | 演示账号预置 | 4 |
| `zjh_bean_log` | 谱豆流水表 | `frontend/data/user.json` | 8 |
| `zjh_content_block` | 结构数据块（分类/歌手/轮播/榜单/资料/练琴/热搜） | `frontend/data/*.json` | 7 |
| `zjh_verify_code` | 验证码表（6 位码、5 分钟有效、用后置 used） | 发送验证码时写入 | 动态 |

> 合计 14 张表（AI 6 张 + 业务 8 张）。`zjh_user` 于 2026-12-10 补充
> `location / gender / bio / wechat_openid / last_login_at` 五个字段，
> 支撑个人信息页的读写与微信一键登录。

---

## 三、建表语句（按执行顺序）

### 1. 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS youpume_llm DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE youpume_llm;
```

### 2. 会话表 zjh_ai_session

```sql
CREATE TABLE IF NOT EXISTS zjh_ai_session (
  id            INT           NOT NULL AUTO_INCREMENT COMMENT '会话主键',
  title         VARCHAR(120)  NOT NULL DEFAULT '新的对话' COMMENT '会话标题',
  platform      VARCHAR(40)   NOT NULL DEFAULT 'siliconflow' COMMENT '使用的模型平台',
  model         VARCHAR(80)   NOT NULL DEFAULT '' COMMENT '使用的模型名称',
  scene         VARCHAR(30)   NOT NULL DEFAULT 'chat' COMMENT '场景：chat/rag/review',
  message_count INT           NOT NULL DEFAULT 0 COMMENT '消息条数',
  round_count   INT           NOT NULL DEFAULT 0 COMMENT '对话轮数',
  summary       TEXT          COMMENT '历史压缩摘要',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_session_updated (updated_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = 'AI 会话表';
```

### 3. 消息表 zjh_ai_message

```sql
CREATE TABLE IF NOT EXISTS zjh_ai_message (
  id          INT          NOT NULL AUTO_INCREMENT COMMENT '消息主键',
  session_id  INT          NOT NULL COMMENT '所属会话 ID',
  role        VARCHAR(20)  NOT NULL COMMENT '角色：user/assistant/system',
  content     TEXT         NOT NULL COMMENT '消息正文',
  tokens      INT          NOT NULL DEFAULT 0 COMMENT '估算 Token 数',
  compressed  TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否已被压缩进摘要：1 是',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_message_session (session_id, id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = 'AI 消息表';
```

### 4. 知识库文档表 zjh_kb_document

```sql
CREATE TABLE IF NOT EXISTS zjh_kb_document (
  id           INT           NOT NULL AUTO_INCREMENT COMMENT '文档主键',
  filename     VARCHAR(180)  NOT NULL COMMENT '原始文件名',
  stored_name  VARCHAR(180)  NOT NULL DEFAULT '' COMMENT '服务器存储文件名',
  filetype     VARCHAR(20)   NOT NULL DEFAULT 'txt' COMMENT '文件类型：txt/md/pdf',
  filesize     INT           NOT NULL DEFAULT 0 COMMENT '文件字节数',
  char_count   INT           NOT NULL DEFAULT 0 COMMENT '解析出的字符数',
  chunk_count  INT           NOT NULL DEFAULT 0 COMMENT '切分出的分块数',
  status       VARCHAR(20)   NOT NULL DEFAULT 'pending' COMMENT '状态：pending/parsing/ready/failed',
  remark       VARCHAR(255)  NOT NULL DEFAULT '' COMMENT '备注',
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (id),
  KEY idx_doc_created (created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '知识库文档表';
```

### 5. 知识库分块表 zjh_kb_chunk

```sql
CREATE TABLE IF NOT EXISTS zjh_kb_chunk (
  id          INT          NOT NULL AUTO_INCREMENT COMMENT '分块主键',
  doc_id      INT          NOT NULL COMMENT '所属文档 ID',
  chunk_index INT          NOT NULL DEFAULT 0 COMMENT '分块序号',
  content     TEXT         NOT NULL COMMENT '分块正文',
  keywords    VARCHAR(500) NOT NULL DEFAULT '' COMMENT '关键词（逗号分隔）',
  score       FLOAT        NOT NULL DEFAULT 0 COMMENT '关键词命中权重',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_chunk_doc (doc_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '知识库分块表';
```

### 6. 评论情感分析结果表 zjh_review_result

```sql
CREATE TABLE IF NOT EXISTS zjh_review_result (
  id           INT          NOT NULL AUTO_INCREMENT COMMENT '结果主键',
  source_text  TEXT         NOT NULL COMMENT '待分析的评论原文',
  sentiment    VARCHAR(20)  NOT NULL DEFAULT 'neutral' COMMENT '情感极性：positive/neutral/negative',
  confidence   FLOAT        NOT NULL DEFAULT 0 COMMENT '置信度 0~1',
  aspects      VARCHAR(255) NOT NULL DEFAULT '' COMMENT '涉及维度，逗号分隔',
  entities     VARCHAR(500) NOT NULL DEFAULT '' COMMENT '实体列表，JSON 字符串',
  summary      VARCHAR(255) NOT NULL DEFAULT '' COMMENT '一句话摘要',
  need_review  TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否需要人工复核：1 是',
  retry_count  INT          NOT NULL DEFAULT 0 COMMENT '校验失败重试次数',
  raw_output   TEXT         COMMENT '模型原始返回',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_review_created (created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '评论情感分析结果表';
```

### 7. 模型平台配置表 zjh_ai_platform

```sql
CREATE TABLE IF NOT EXISTS zjh_ai_platform (
  id         INT          NOT NULL AUTO_INCREMENT COMMENT '平台主键',
  code       VARCHAR(40)  NOT NULL COMMENT '平台标识：siliconflow/qiniu',
  name       VARCHAR(60)  NOT NULL COMMENT '平台名称',
  base_url   VARCHAR(160) NOT NULL COMMENT 'OpenAI 兼容 BaseURL',
  model      VARCHAR(80)  NOT NULL COMMENT '模型 ID',
  env_key    VARCHAR(60)  NOT NULL COMMENT '对应的环境变量名',
  is_default TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否默认平台：1 是',
  remark     VARCHAR(160) NOT NULL DEFAULT '' COMMENT '备注',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_platform_code (code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '大模型平台配置表';
```

---

## 四、测试数据（每表不少于 8 条）

### zjh_ai_session（8 条）

```sql
INSERT INTO zjh_ai_session (title, platform, model, scene, message_count, round_count, summary) VALUES
('C 调音阶怎么按最省力', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '用户询问吉他的 C 调音阶指法，已说明从 6 弦 3 品开始。'),
('《晴天》副歌和弦走向', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'rag', 4, 2, '已从知识库检索到《晴天》副歌段落和弦为 Am-D-G-C。'),
('指弹练习曲谱推荐', 'qiniu', 'qiniu/conatus-free', 'chat', 4, 2, NULL),
('变调夹夹到 3 品能弹哪些歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 8, 4, '用户询问变调夹 3 品的适用曲目，已给出民谣转调建议。'),
('新手多久能弹完一首完整的歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL),
('尤克里里和弦只有四个键吗', 'qiniu', 'qiniu/conatus-free', 'chat', 2, 1, NULL),
('在线客服：营业时间与配送范围', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '客服人设：仅回答营业时间、配送范围、退换货三类问题。'),
('曲谱评论情感批量分析', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'review', 0, 0, NULL);
```

### zjh_ai_message（16 条）

```sql
INSERT INTO zjh_ai_message (session_id, role, content, tokens, compressed) VALUES
(1, 'user', 'C 调音阶在吉他上怎么按？', 14, 0),
(1, 'assistant', 'C 大调音阶在吉他上从 6 弦 3 品开始，依次是 3-5-7-8-10-12-10-8。', 32, 0),
(1, 'user', '那我换成尤克里里呢？', 11, 0),
(1, 'assistant', '尤克里里是 GCEA 四弦，常用 C 调音阶是 0003 起步。', 26, 0),
(2, 'user', '《晴天》副歌用的是哪几个和弦？', 15, 0),
(2, 'assistant', '根据知识库，《晴天》副歌段落的核心和弦为 Am - D - G - C，转换自然，适合扫弦。', 38, 0),
(3, 'user', '推荐几首适合指弹入门的手指练习曲', 19, 0),
(3, 'assistant', '推荐《风之诗》《Tears in Heaven》片段入门，先练分解和弦。', 30, 0),
(4, 'user', '变调夹夹 3 品是不是所有歌都行', 17, 0),
(4, 'assistant', '不是。变调夹会整体升高音高，流行弹唱很适合，但指弹与古典不建议。', 32, 0),
(4, 'user', '那民谣呢', 5, 0),
(4, 'assistant', '民谣指弹同样慎用；如果是弹唱向的民谣则完全可以用。', 25, 0),
(5, 'user', '新手练多久能弹完一首歌', 12, 0),
(5, 'assistant', '以每天 30 分钟计，简单弹唱曲约 2 到 4 周可完整弹唱。', 27, 0),
(6, 'user', '尤克里里是不是只有四个和弦', 13, 0),
(6, 'assistant', '是四个弦，常用 C、Am、F、G 四个和弦即可弹唱大量流行歌。', 29, 0),
(7, 'user', '你们几点关门', 8, 0),
(7, 'assistant', '本店营业时间为每天 10:00 - 22:00，欢迎到店选购曲谱。', 27, 0),
(7, 'user', '能送到宿舍吗', 8, 0),
(7, 'assistant', '支持校内配送至宿舍楼，需要在结算页填写楼栋与房间号。', 30, 0),
(8, 'user', '谱速调快一点', 8, 0);
```

### zjh_kb_document（8 条）

```sql
INSERT INTO zjh_kb_document (filename, stored_name, filetype, filesize, char_count, chunk_count, status, remark) VALUES
('有谱么曲谱库使用说明.txt', 'doc_1.txt', 'txt', 412, 412, 1, 'ready', '项目整体说明，演示用'),
('吉他常用和弦速查表.txt', 'doc_2.txt', 'txt', 528, 528, 1, 'ready', 'C/G/D/A/E/Am 等基础和弦'),
('指拨入门练习指南.txt', 'doc_3.txt', 'txt', 386, 386, 1, 'ready', '指弹练习方法论'),
('节奏型基础训练.txt', 'doc_4.txt', 'txt', 344, 344, 1, 'ready', '常见节奏型说明'),
('调弦与保养指南.txt', 'doc_5.txt', 'txt', 398, 398, 1, 'ready', '换弦与保养要点'),
('读谱基础教程.txt', 'doc_6.txt', 'txt', 372, 372, 1, 'ready', '简谱与六线谱识读'),
('谱友常见问题FAQ.txt', 'doc_7.txt', 'txt', 356, 356, 1, 'ready', '高频问题与解答'),
('购课与会员说明.txt', 'doc_8.txt', 'txt', 408, 408, 1, 'ready', '会员权益与课程说明');
```

### zjh_kb_chunk（8 条）

```sql
INSERT INTO zjh_kb_chunk (doc_id, chunk_index, content, keywords, score) VALUES
(1, 0, '有谱么是一站式智能曲谱应用，提供吉他、尤克里里、钢琴曲谱，支持转调、变调夹、节拍器与社区交流。', '有谱么,曲谱,应用,智能,吉他,尤克里里', 0),
(2, 0, '常用和弦：C = x32010，G = 320003，D = xx0232，A = x02220，E = 022100，Am = x02210。', '和弦,C,G,D,A,E,Am,速查', 0),
(3, 0, '指弹入门建议：先从分解和弦练起，右手 p-i-m-a 依次拨弦，速度从 60 BPM 逐步提升到 90 BPM。', '指弹,入门,分解和弦,右手,BPM,练习', 0),
(4, 0, '基础节奏型：4/4 拍常见 down-down-up-up，2/4 拍常见 down-up，练习时先打拍再弹。', '节奏型,4/4,2/4,down,up,节拍', 0),
(5, 0, '调弦建议每六个月一次，尼龙弦新琴前两周每天少量练习；琴颈变形可用调弦旋钮微调。', '调弦,换弦,保养,琴颈,尼龙弦', 0),
(6, 0, '简谱数字即音级，1 唱作 do；六线谱上行是六根弦，数字是品位，0 表示空弦。', '简谱,六线谱,数字,品位,空弦,识读', 0),
(7, 0, '常见问题：如何切换横竖屏？如何在手机端收藏曲谱？如何在后台查看我的练琴记录？', 'FAQ,横竖屏,收藏,练琴记录,后台', 0),
(8, 0, '会员权益包含高清曲谱、无广告、离线下载与专项课程；谱豆可用于兑换 30 天会员。', '会员,权益,高清,无广告,谱豆,兑换', 0);
```

### zjh_review_result（8 条）

```sql
INSERT INTO zjh_review_result (source_text, sentiment, confidence, aspects, entities, summary, need_review, retry_count, raw_output) VALUES
('曲谱排版很清晰，转调后歌词也对得上，好用！', 'positive', 0.95, '排版,转调,歌词', '[{"name":"有谱么","type":"brand"}]', '排版清晰、转调准确，曲谱很好用。', 0, 0, NULL),
('指板图有点小，撑大才能看清，建议优化。', 'neutral', 0.72, '指板图,显示', '[]', '指板图偏小，需要放大才能看清。', 1, 0, NULL),
('下载后打不开，缓存清空也没用，浪费时间。', 'negative', 0.91, '下载,稳定性', '[]', '下载后无法打开，缓存清理无效。', 0, 1, NULL),
('节拍器很准，练习效率提高了不少。', 'positive', 0.93, '节拍器,练习', '[]', '节拍器准确，练习效率提升。', 0, 0, NULL),
('内容还行，就是更新太慢了。', 'neutral', 0.68, '内容,更新频率', '[]', '内容尚可，但更新频率偏低。', 1, 0, NULL),
('客服响应很快，问题当场就解决了，点赞！', 'positive', 0.96, '客服,响应', '[]', '客服响应迅速，当场解决问题。', 0, 0, NULL),
('滚屏速度和歌曲对不上，体验很差。', 'negative', 0.88, '滚屏,同步', '[]', '滚屏速度与歌曲不同步，体验差。', 0, 0, NULL),
('希望增加更多古典吉他独奏谱。', 'neutral', 0.75, '曲谱类型,期望', '[]', '希望补充更多古典吉他独奏谱。', 1, 0, NULL);
```

### zjh_ai_platform（8 条）

```sql
INSERT INTO zjh_ai_platform (code, name, base_url, model, env_key, is_default, remark) VALUES
('siliconflow', '硅基流动 SiliconFlow', 'https://api.siliconflow.cn/v1', 'deepseek-ai/DeepSeek-V4-Flash', 'SILICONFLOW_API_KEY', 1, '推荐平台，有新人免费额度，需实名认证并领取认证奖励券'),
('qiniu', '七牛云 AI 推理', 'https://api.qnaigc.com/v1', 'qiniu/conatus-free', 'QINIU_API_KEY', 0, 'OpenAI 兼容，切换时只改 baseURL 与 model'),
('siliconflow-qwen', '硅基流动 · 通义千问 Plus', 'https://api.siliconflow.cn/v1', 'Qwen/Qwen2.5-72B-Instruct', 'SILICONFLOW_API_KEY', 0, '同一 Key 下切换模型，用于对比不同模型输出差异'),
('siliconflow-glm', '硅基流动 · 智谱 GLM-4', 'https://api.siliconflow.cn/v1', 'THUDM/glm-4-9b-chat', 'SILICONFLOW_API_KEY', 0, '用于提示词工程的模型对比实验'),
('siliconflow-llama', '硅基流动 · Llama 3.1', 'https://api.siliconflow.cn/v1', 'meta-llama/Llama-3.1-8B-Instruct', 'SILICONFLOW_API_KEY', 0, '开源模型对照组'),
('qiniu-conatus', '七牛云 · Conatus Free', 'https://api.qnaigc.com/v1', 'qiniu/conatus-free', 'QINIU_API_KEY', 0, '七牛免费推理模型'),
('local-ollama', '本地 Ollama（离线演示）', 'http://127.0.0.1:11434/v1', 'qwen2.5:7b', 'LOCAL_API_KEY', 0, '无需联网，本机 Ollama 部署时可用'),
('mock', 'Mock 模拟平台', 'http://127.0.0.1:8904/mock', 'mock-model', 'MOCK_API_KEY', 0, '未申请 Key 时的降级演示，返回本地构造回答');
```

---

## 五、校验语句

```sql
-- 逐表核对条数，应为 8 / 16 / 8 / 8 / 8 / 8
SELECT 'session' AS tbl, COUNT(*) AS cnt FROM zjh_ai_session
UNION ALL SELECT 'message', COUNT(*) FROM zjh_ai_message
UNION ALL SELECT 'document', COUNT(*) FROM zjh_kb_document
UNION ALL SELECT 'chunk', COUNT(*) FROM zjh_kb_chunk
UNION ALL SELECT 'review', COUNT(*) FROM zjh_review_result
UNION ALL SELECT 'platform', COUNT(*) FROM zjh_ai_platform;

-- 关联校验：查看每个会话的消息条数
SELECT s.id, s.title, COUNT(m.id) AS msg_count
FROM zjh_ai_session s LEFT JOIN zjh_ai_message m ON m.session_id = s.id
GROUP BY s.id, s.title ORDER BY s.id;
```

## 六、后端自动建表说明

`backend/app.js` 启动时会自动执行 `backend/scripts/schema.sql` 中的建表语句
（`CREATE TABLE IF NOT EXISTS` 幂等执行），因此即使数据库为空也能自动创建表结构。
测试数据需通过本文件的 INSERT 语句或页面「知识库上传」功能产生。

修改时间：2026-12-03

---

# 第二部分 · 三级项目业务表（2026-12-07 新增）

> 执行顺序：`schema.sql` 建表 → `db/seed-catalog.js` 导入数据。
> `npm run init-db` 会自动完成「建库 → 建表 → 业务数据重置导入 → 条数校验」；
> `npm start` 启动时若检测到业务表为空，也会自动补齐一次（幂等，不覆盖后台改动）。

## 七、业务表建表语句

```sql
-- 曲谱表：payload 保存完整对象（段落、版本、指法），列表字段冗余便于检索
CREATE TABLE IF NOT EXISTS zjh_song (
  id            INT           NOT NULL AUTO_INCREMENT,
  name          VARCHAR(120)  NOT NULL,
  artist        VARCHAR(80)   NOT NULL DEFAULT '',
  album         VARCHAR(120)  NOT NULL DEFAULT '',
  types         VARCHAR(120)  NOT NULL DEFAULT '',
  key_name      VARCHAR(20)   NOT NULL DEFAULT 'C',
  tempo         INT           NOT NULL DEFAULT 80,
  views         INT           NOT NULL DEFAULT 0,
  favors        INT           NOT NULL DEFAULT 0,
  difficulty    TINYINT       NOT NULL DEFAULT 1,
  cover         VARCHAR(200)  NOT NULL DEFAULT '',
  uploader      VARCHAR(80)   NOT NULL DEFAULT '',
  status        TINYINT       NOT NULL DEFAULT 1 COMMENT '1 上架 / 0 下架',
  payload       JSON          NULL,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id), KEY idx_song_name (name), KEY idx_song_artist (artist), KEY idx_song_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 用户表：密码只存 scrypt$盐$摘要，role=admin 才能进后台
CREATE TABLE IF NOT EXISTS zjh_user (
  id            INT           NOT NULL AUTO_INCREMENT,
  account       VARCHAR(60)   NOT NULL,
  password_hash VARCHAR(200)  NOT NULL DEFAULT '',
  nickname      VARCHAR(60)   NOT NULL DEFAULT '',
  avatar        VARCHAR(200)  NOT NULL DEFAULT 'assets/images/avatar-6.svg',
  instrument    VARCHAR(40)   NOT NULL DEFAULT '木吉他',
  minutes       INT           NOT NULL DEFAULT 0,
  role          VARCHAR(20)   NOT NULL DEFAULT 'user',
  status        TINYINT       NOT NULL DEFAULT 1,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uk_user_account (account), KEY idx_user_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 令牌表：登录下发 64 位随机串，7 天过期，退出即删
CREATE TABLE IF NOT EXISTS zjh_auth_token (
  token         CHAR(64)      NOT NULL,
  user_id       INT           NOT NULL,
  expires_at    DATETIME      NOT NULL,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token), KEY idx_token_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 动态表：status 控制隐藏，pinned 控制置顶，payload 保留评论数组
CREATE TABLE IF NOT EXISTS zjh_post (
  id            INT           NOT NULL AUTO_INCREMENT,
  user_name     VARCHAR(60)   NOT NULL DEFAULT '',
  avatar        VARCHAR(200)  NOT NULL DEFAULT '',
  topic         VARCHAR(40)   NOT NULL DEFAULT '',
  content       VARCHAR(600)  NOT NULL DEFAULT '',
  likes         INT           NOT NULL DEFAULT 0,
  comments      INT           NOT NULL DEFAULT 0,
  status        TINYINT       NOT NULL DEFAULT 1,
  pinned        TINYINT       NOT NULL DEFAULT 0,
  payload       JSON          NULL,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), KEY idx_post_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 收藏表：一个用户对一首曲谱只能收藏一次
CREATE TABLE IF NOT EXISTS zjh_favorite (
  id            INT           NOT NULL AUTO_INCREMENT,
  user_id       INT           NOT NULL,
  song_id       INT           NOT NULL,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uk_fav_user_song (user_id, song_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 谱豆流水表
CREATE TABLE IF NOT EXISTS zjh_bean_log (
  id            INT           NOT NULL AUTO_INCREMENT,
  user_id       INT           NOT NULL DEFAULT 0,
  action        VARCHAR(80)   NOT NULL DEFAULT '',
  amount        INT           NOT NULL DEFAULT 0,
  status        VARCHAR(20)   NOT NULL DEFAULT '已完成',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), KEY idx_bean_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 内容块表：结构与 data/*.json 完全一致，前端可无缝切换接口
CREATE TABLE IF NOT EXISTS zjh_content_block (
  block_key     VARCHAR(40)   NOT NULL,
  payload       JSON          NOT NULL,
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (block_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## 八、个人信息与验证码表变更（2026-12-10）

### 1. zjh_user 新增字段

```sql
ALTER TABLE zjh_user ADD COLUMN location      VARCHAR(60)  NOT NULL DEFAULT '地球' COMMENT '所在地';
ALTER TABLE zjh_user ADD COLUMN gender        VARCHAR(10)  NOT NULL DEFAULT '保密' COMMENT '性别';
ALTER TABLE zjh_user ADD COLUMN bio           VARCHAR(200) NOT NULL DEFAULT ''     COMMENT '个人简介';
ALTER TABLE zjh_user ADD COLUMN wechat_openid VARCHAR(80)  NOT NULL DEFAULT ''     COMMENT '微信 openid';
ALTER TABLE zjh_user ADD COLUMN last_login_at DATETIME     NULL                    COMMENT '最近登录时间';
```

> 这五条同时写在 `db/migrations.js` 里，后端启动与 `npm run init-db` 都会执行，
> 重复执行产生的 1060（字段已存在）错误会被忽略，不需要手动判断。

### 2. 验证码表 zjh_verify_code

```sql
CREATE TABLE IF NOT EXISTS zjh_verify_code (
  id         INT          NOT NULL AUTO_INCREMENT COMMENT '主键',
  account    VARCHAR(60)  NOT NULL                COMMENT '手机号或邮箱',
  code       CHAR(6)      NOT NULL                COMMENT '6 位数字验证码',
  scene      VARCHAR(20)  NOT NULL DEFAULT 'login' COMMENT '场景：login / register',
  expires_at DATETIME     NOT NULL                COMMENT '过期时间',
  used       TINYINT      NOT NULL DEFAULT 0      COMMENT '1 已使用',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  PRIMARY KEY (id),
  KEY idx_code_account (account, scene),
  KEY idx_code_expire (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='验证码表';
```

### 3. 验证码校验 SQL（接口内部实际执行）

```sql
-- 取该账号最新一条未使用且未过期的验证码
SELECT * FROM zjh_verify_code
WHERE account = ? AND used = 0 AND expires_at > NOW()
ORDER BY id DESC LIMIT 1;

-- 校验通过后立即置为已使用，避免重复登录
UPDATE zjh_verify_code SET used = 1 WHERE id = ?;
```

---

## 九、业务数据导入

```bash
cd backend

# 一键重建（会清空并重新导入业务表）
npm run init-db

# 只重置业务数据（不动 AI 相关表）
npm run init-catalog
```

导入脚本 `db/seed-catalog.js` 的行为：

1. 读取 `frontend/data/songs.json` → `zjh_song`（完整对象写入 `payload`）；
2. 读取 `frontend/data/community.json` → `zjh_post`（评论数组写入 `payload`）；
3. 读取 `frontend/data/ranking.json` 的练琴榜 → `zjh_user`（练琴榜账号无密码，不可登录）；
4. 写入管理员 `admin / zjh@904` 与演示账号 `24001010904 / zjh123456`；
5. `frontend/data/user.json` 的谱豆记录 → `zjh_bean_log`，并预置 4 条收藏；
6. 其余 JSON 整块写入 `zjh_content_block`（键：categories / artists / banners / ranking / user / practice / songs_meta）。

> 安全说明：本文件不记录任何明文密码的哈希值；`admin / zjh@904` 仅为课程演示账号，
> 生产环境必须改为强密码并删除演示账号。

## 十、校验语句

```sql
USE youpume_llm;

SELECT COUNT(*) AS songs FROM zjh_song;            -- 16
SELECT COUNT(*) AS users FROM zjh_user;            -- 10
SELECT COUNT(*) AS posts FROM zjh_post;            -- 6
SELECT COUNT(*) AS beans FROM zjh_bean_log;        -- 8
SELECT COUNT(*) AS blocks FROM zjh_content_block;  -- 7
SELECT COUNT(*) AS codes FROM zjh_verify_code;     -- 动态（用后保留，便于答辩演示）

-- 个人信息字段与微信绑定情况
SELECT account, nickname, location, gender, bio, wechat_openid, last_login_at
FROM zjh_user ORDER BY id LIMIT 5;

-- 某用户的登录设备数（个人页「当前登录 N 台设备」同源）
SELECT COUNT(*) AS devices FROM zjh_auth_token
WHERE user_id = ? AND expires_at > NOW();

-- 曲谱类型分布（后台环形图同源）
SELECT types, COUNT(*) FROM zjh_song WHERE status = 1 GROUP BY types;

-- 近 7 日新增用户（后台折线图同源）
SELECT DATE_FORMAT(created_at, '%m-%d') d, COUNT(*)
FROM zjh_user WHERE role = 'user' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
GROUP BY d ORDER BY d;
```

修改时间：2026-12-10

---

## 附：数据库导出与一键重建（2026-12-10 新增）

提交要求除本文件外还需一份可直接执行的导出文件。导出脚本已随项目提供（2026-12-10 重组后位于 `backend/scripts/`）：

```bash
cd backend
npm run export-sql        # 等价于 node db/export-sql.js
# 输出：项目上一级目录/24001010904-张敬恒.sql（建表 + 全部测试数据，含 DROP TABLE IF EXISTS）
```

导出实测结果：**14 张表 / 343 行数据**，在临时库 `youpume_verify` 中重建后表数与行数一致，
中文与 JSON 字段（`zjh_song.payload`）均正常，可用于答辩现场演示「按导出文件重建数据库」。

| 表 | 行数 | 表 | 行数 |
| --- | --- | --- | --- |
| `zjh_song` | 16 | `zjh_user` | 10 |
| `zjh_post` | 6 | `zjh_bean_log` | 8 |
| `zjh_favorite` | 4 | `zjh_content_block` | 7 |
| `zjh_auth_token` | 6 | `zjh_verify_code` | 0（运行期临时表，用后即弃） |
| `zjh_ai_session` | 43 | `zjh_ai_message` | 111 |
| `zjh_kb_document` | 40 | `zjh_kb_chunk` | 40 |
| `zjh_review_result` | 40 | `zjh_ai_platform` | 8 |
