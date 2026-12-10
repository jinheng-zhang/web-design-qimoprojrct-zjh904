-- ============================================================
-- 有谱么 APP 复刻 · LLM 应用设计 数据库表结构
-- 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
-- 时间：2026-12-10  使用模型：DeepSeek-V4.1-Flash
-- 说明：全部表名与字段名以 zjh_ 开头（共 14 张：AI 6 张 + 业务 8 张）
--       执行方式：mysql -uroot -p < db/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS youpume_llm DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE youpume_llm;

-- ============================================================
-- 表 1  zjh_ai_session  会话表
-- 说明：保存一次多轮对话的元信息，支撑会话列表、重命名与历史回放
-- ============================================================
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

-- ============================================================
-- 表 2  zjh_ai_message  消息表
-- 说明：逐条保存 user / assistant / system 消息，支撑上下文回放与压缩
-- ============================================================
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

-- ============================================================
-- 表 3  zjh_kb_document  知识库文档表
-- 说明：RAG 方向的文件上传记录，包含解析状态与切分数量
-- ============================================================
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

-- ============================================================
-- 表 4  zjh_kb_chunk  知识库分块表
-- 说明：文档切分后的片段，RAG 检索时按关键词相似度取 Top-K
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_kb_chunk (
  id          INT          NOT NULL AUTO_INCREMENT COMMENT '分块主键',
  doc_id      INT          NOT NULL COMMENT '所属文档 ID',
  chunk_index INT          NOT NULL DEFAULT 0 COMMENT '分块序号',
  content     TEXT         NOT NULL COMMENT '分块正文',
  keywords    VARCHAR(500) NOT NULL DEFAULT '' COMMENT '关键词（逗号分隔）',
  score       FLOAT        NOT NULL DEFAULT 0 COMMENT '向量维度摘要：关键词命中权重',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_chunk_doc (doc_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '知识库分块表';

-- ============================================================
-- 表 5  zjh_review_result  评论情感分析结果表
-- 说明：Harness Engineering 方向的结构化输出落库，记录校验与重试情况
-- ============================================================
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

-- ============================================================
-- 表 6  zjh_ai_platform  模型平台配置表
-- 说明：记录可选的大模型平台，实现前端下拉框热切换
-- ============================================================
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


-- ============================================================
-- 测试数据
-- ============================================================

-- 表 1 测试数据：8 条会话
INSERT INTO zjh_ai_session (title, platform, model, scene, message_count, round_count, summary) VALUES
('C 调音阶怎么按最省力', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '用户询问吉他的 C 调音阶指法，已说明从 6 弦 3 品开始。'),
('《晴天》副歌和弦走向', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'rag', 4, 2, '已从知识库检索到《晴天》副歌段落和弦为 Am-D-G-C。'),
('指弹练习曲谱推荐', 'qiniu', 'qiniu/conatus-free', 'chat', 4, 2, NULL),
('变调夹夹到 3 品能弹哪些歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 8, 4, '用户询问变调夹 3 品的适用曲目，已给出民谣转调建议。'),
('新手多久能弹完一首完整的歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL),
('尤克里里和弦只有四个键吗', 'qiniu', 'qiniu/conatus-free', 'chat', 2, 1, NULL),
('在线客服：营业时间与配送范围', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '客服人设：仅回答营业时间、配送范围、退换货三类问题。'),
('曲谱评论情感批量分析', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'review', 0, 0, NULL);

-- 表 2 测试数据：16 条消息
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

-- 表 3 测试数据：8 条知识库文档
-- 说明：插入顺序即 doc_id 顺序（1~8），与表 4 的 doc_id 一一对应
INSERT INTO zjh_kb_document (filename, stored_name, filetype, filesize, char_count, chunk_count, status, remark) VALUES
('有谱么曲谱库使用说明.txt', 'doc_1.txt', 'txt', 412, 412, 1, 'ready', '项目整体说明，演示用'),
('吉他常用和弦速查表.txt', 'doc_2.txt', 'txt', 528, 528, 1, 'ready', 'C/G/D/A/E/Am 等基础和弦'),
('指拨入门练习指南.txt', 'doc_3.txt', 'txt', 386, 386, 1, 'ready', '指弹练习方法论'),
('节奏型基础训练.txt', 'doc_4.txt', 'txt', 344, 344, 1, 'ready', '常见节奏型说明'),
('调弦与保养指南.txt', 'doc_5.txt', 'txt', 398, 398, 1, 'ready', '换弦与保养要点'),
('读谱基础教程.txt', 'doc_6.txt', 'txt', 372, 372, 1, 'ready', '简谱与六线谱识读'),
('谱友常见问题FAQ.txt', 'doc_7.txt', 'txt', 356, 356, 1, 'ready', '高频问题与解答'),
('购课与会员说明.txt', 'doc_8.txt', 'txt', 408, 408, 1, 'ready', '会员权益与课程说明');

-- 表 4 测试数据：8 条知识库分块（doc_id 对应表 3 中同序号的文档）
INSERT INTO zjh_kb_chunk (doc_id, chunk_index, content, keywords, score) VALUES
(1, 0, '有谱么是一站式智能曲谱应用，提供吉他、尤克里里、钢琴曲谱，支持转调、变调夹、节拍器与社区交流。', '有谱么,曲谱,应用,智能,吉他,尤克里里', 0),
(2, 0, '常用和弦：C = x32010，G = 320003，D = xx0232，A = x02220，E = 022100，Am = x02210。', '和弦,C,G,D,A,E,Am,速查', 0),
(3, 0, '指弹入门建议：先从分解和弦练起，右手 p-i-m-a 依次拨弦，速度从 60 BPM 逐步提升到 90 BPM。', '指弹,入门,分解和弦,右手,BPM,练习', 0),
(4, 0, '基础节奏型：4/4 拍常见 down-down-up-up，2/4 拍常见 down-up，练习时先打拍再弹。', '节奏型,4/4,2/4,down,up,节拍', 0),
(5, 0, '调弦建议每六个月一次，尼龙弦新琴前两周每天少量练习；琴颈变形可用调弦旋钮微调。', '调弦,换弦,保养,琴颈,尼龙弦', 0),
(6, 0, '简谱数字即音级，1 唱作 do；六线谱上行是六根弦，数字是品位，0 表示空弦。', '简谱,六线谱,数字,品位,空弦,识读', 0),
(7, 0, '常见问题：如何切换横竖屏？如何在手机端收藏曲谱？如何在后台查看我的练琴记录？', 'FAQ,横竖屏,收藏,练琴记录,后台', 0),
(8, 0, '会员权益包含高清曲谱、无广告、离线下载与专项课程；谱豆可用于兑换 30 天会员。', '会员,权益,高清,无广告,谱豆,兑换', 0);

-- 表 5 测试数据：8 条评论情感分析结果
INSERT INTO zjh_review_result (source_text, sentiment, confidence, aspects, entities, summary, need_review, retry_count, raw_output) VALUES
('曲谱排版很清晰，转调后歌词也对得上，好用！', 'positive', 0.95, '排版,转调,歌词', '[{"name":"有谱么","type":"brand"}]', '排版清晰、转调准确，曲谱很好用。', 0, 0, NULL),
('指板图有点小，撑大才能看清，建议优化。', 'neutral', 0.72, '指板图,显示', '[]', '指板图偏小，需要放大才能看清。', 1, 0, NULL),
('下载后打不开，缓存清空也没用，浪费时间。', 'negative', 0.91, '下载,稳定性', '[]', '下载后无法打开，缓存清理无效。', 0, 1, NULL),
('节拍器很准，练习效率提高了不少。', 'positive', 0.93, '节拍器,练习', '[]', '节拍器准确，练习效率提升。', 0, 0, NULL),
('内容还行，就是更新太慢了。', 'neutral', 0.68, '内容,更新频率', '[]', '内容尚可，但更新频率偏低。', 1, 0, NULL),
('客服响应很快，问题当场就解决了，点赞！', 'positive', 0.96, '客服,响应', '[]', '客服响应迅速，当场解决问题。', 0, 0, NULL),
('滚屏速度和歌曲对不上，体验很差。', 'negative', 0.88, '滚屏,同步', '[]', '滚屏速度与歌曲不同步，体验差。', 0, 0, NULL),
('希望增加更多古典吉他独奏谱。', 'neutral', 0.75, '曲谱类型,期望', '[]', '希望补充更多古典吉他独奏谱。', 1, 0, NULL);

-- 表 6 测试数据：8 条模型平台配置
INSERT INTO zjh_ai_platform (code, name, base_url, model, env_key, is_default, remark) VALUES
('siliconflow', '硅基流动 SiliconFlow', 'https://api.siliconflow.cn/v1', 'deepseek-ai/DeepSeek-V4-Flash', 'SILICONFLOW_API_KEY', 1, '推荐平台，有新人免费额度，需实名认证并领取认证奖励券'),
('qiniu', '七牛云 AI 推理', 'https://api.qnaigc.com/v1', 'qiniu/conatus-free', 'QINIU_API_KEY', 0, 'OpenAI 兼容，切换时只改 baseURL 与 model'),
('siliconflow-qwen', '硅基流动 · 通义千问 Plus', 'https://api.siliconflow.cn/v1', 'Qwen/Qwen2.5-72B-Instruct', 'SILICONFLOW_API_KEY', 0, '同一 Key 下切换模型，用于对比不同模型输出差异'),
('siliconflow-glm', '硅基流动 · 智谱 GLM-4', 'https://api.siliconflow.cn/v1', 'THUDM/glm-4-9b-chat', 'SILICONFLOW_API_KEY', 0, '用于提示词工程的模型对比实验'),
('siliconflow-llama', '硅基流动 · Llama 3.1', 'https://api.siliconflow.cn/v1', 'meta-llama/Llama-3.1-8B-Instruct', 'SILICONFLOW_API_KEY', 0, '开源模型对照组'),
('qiniu-conatus', '七牛云 · Conatus Free', 'https://api.qnaigc.com/v1', 'qiniu/conatus-free', 'QINIU_API_KEY', 0, '七牛免费推理模型'),
('local-ollama', '本地 Ollama（离线演示）', 'http://127.0.0.1:11434/v1', 'qwen2.5:7b', 'LOCAL_API_KEY', 0, '无需联网，本机 Ollama 部署时可用'),
('mock', 'Mock 模拟平台', 'http://127.0.0.1:8904/mock', 'mock-model', 'MOCK_API_KEY', 0, '未申请 Key 时的降级演示，返回本地构造回答');

-- ============================================================
-- 以下为三级项目业务表（前台页面与后台管理共用）
-- 说明：全部表名、字段名以 zjh_ 开头；数据由 db/seed-catalog.js
--       从 data/*.json 幂等导入，不在此处硬编码 INSERT。
-- ============================================================

-- ============================================================
-- 表 7  zjh_song  曲谱表
-- 说明：payload 保存完整曲谱对象（段落、版本、指法等），
--       列表字段冗余存储，便于搜索、排序与后台分页
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_song (
  id            INT           NOT NULL AUTO_INCREMENT COMMENT '曲谱主键',
  name          VARCHAR(120)  NOT NULL                COMMENT '曲名',
  artist        VARCHAR(80)   NOT NULL DEFAULT ''     COMMENT '歌手',
  album         VARCHAR(120)  NOT NULL DEFAULT ''     COMMENT '专辑',
  types         VARCHAR(120)  NOT NULL DEFAULT ''     COMMENT '曲谱类型，/ 分隔',
  key_name      VARCHAR(20)   NOT NULL DEFAULT 'C'    COMMENT '原调',
  tempo         INT           NOT NULL DEFAULT 80     COMMENT '拍速 BPM',
  views         INT           NOT NULL DEFAULT 0      COMMENT '浏览人次',
  favors        INT           NOT NULL DEFAULT 0      COMMENT '收藏数',
  difficulty    TINYINT       NOT NULL DEFAULT 1      COMMENT '难度 1-3',
  cover         VARCHAR(200)  NOT NULL DEFAULT ''     COMMENT '封面路径',
  uploader      VARCHAR(80)   NOT NULL DEFAULT ''     COMMENT '上传者',
  status        TINYINT       NOT NULL DEFAULT 1      COMMENT '1 上架 / 0 下架',
  payload       JSON          NULL                    COMMENT '完整曲谱对象',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_song_name (name),
  KEY idx_song_artist (artist),
  KEY idx_song_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='曲谱表';

-- ============================================================
-- 表 8  zjh_user  用户表
-- 说明：password_hash 采用 scrypt 加盐哈希，明文密码不落库；
--       role=admin 的账号才能进入后台管理接口
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_user (
  id            INT           NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  account       VARCHAR(60)   NOT NULL                COMMENT '登录账号（手机号/邮箱）',
  password_hash VARCHAR(200)  NOT NULL DEFAULT ''     COMMENT 'scrypt 加盐哈希',
  nickname      VARCHAR(60)   NOT NULL DEFAULT ''     COMMENT '昵称',
  avatar        VARCHAR(200)  NOT NULL DEFAULT 'assets/images/avatar-6.svg' COMMENT '头像',
  instrument    VARCHAR(40)   NOT NULL DEFAULT '木吉他' COMMENT '主修乐器',
  minutes       INT           NOT NULL DEFAULT 0      COMMENT '累计练琴分钟',
  location      VARCHAR(60)   NOT NULL DEFAULT '地球' COMMENT '所在地',
  gender        VARCHAR(10)   NOT NULL DEFAULT '保密' COMMENT '性别：男 / 女 / 保密',
  bio           VARCHAR(200)  NOT NULL DEFAULT ''     COMMENT '个人简介',
  wechat_openid VARCHAR(80)   NOT NULL DEFAULT ''     COMMENT '微信 openid（演示环境为模拟值）',
  last_login_at DATETIME      NULL                    COMMENT '最近登录时间',
  role          VARCHAR(20)   NOT NULL DEFAULT 'user' COMMENT 'user / admin',
  status        TINYINT       NOT NULL DEFAULT 1      COMMENT '1 正常 / 0 禁用',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_account (account),
  KEY idx_user_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ============================================================
-- 表 9  zjh_auth_token  登录令牌表
-- 说明：登录成功后下发随机令牌，服务端校验 Bearer Token，
--       过期时间 7 天，退出登录即删除
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_auth_token (
  token         CHAR(64)      NOT NULL COMMENT '随机令牌',
  user_id       INT           NOT NULL COMMENT '所属用户',
  expires_at    DATETIME      NOT NULL COMMENT '过期时间',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '签发时间',
  PRIMARY KEY (token),
  KEY idx_token_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录令牌表';

-- ============================================================
-- 表 10  zjh_post  社区动态表
-- 说明：status 控制隐藏，pinned 控制置顶，后台可审核
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_post (
  id            INT           NOT NULL AUTO_INCREMENT COMMENT '动态主键',
  user_name     VARCHAR(60)   NOT NULL DEFAULT ''     COMMENT '发布者昵称',
  avatar        VARCHAR(200)  NOT NULL DEFAULT ''     COMMENT '发布者头像',
  topic         VARCHAR(40)   NOT NULL DEFAULT ''     COMMENT '话题',
  content       VARCHAR(600)  NOT NULL DEFAULT ''     COMMENT '正文',
  likes         INT           NOT NULL DEFAULT 0      COMMENT '点赞数',
  comments      INT           NOT NULL DEFAULT 0      COMMENT '评论数',
  status        TINYINT       NOT NULL DEFAULT 1      COMMENT '1 显示 / 0 隐藏',
  pinned        TINYINT       NOT NULL DEFAULT 0      COMMENT '1 置顶',
  payload       JSON          NULL                    COMMENT '完整动态对象（含评论列表）',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (id),
  KEY idx_post_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区动态表';

-- ============================================================
-- 表 11  zjh_favorite  收藏表
-- 说明：用户与曲谱唯一约束，支撑收藏列表与统计
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_favorite (
  id            INT           NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  user_id       INT           NOT NULL                COMMENT '用户',
  song_id       INT           NOT NULL                COMMENT '曲谱',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_fav_user_song (user_id, song_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- ============================================================
-- 表 12  zjh_bean_log  谱豆流水表
-- 说明：记录签到、练琴、分享等谱豆变动，后台可分页查看
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_bean_log (
  id            INT           NOT NULL AUTO_INCREMENT COMMENT '流水主键',
  user_id       INT           NOT NULL DEFAULT 0      COMMENT '用户',
  action        VARCHAR(80)   NOT NULL DEFAULT ''     COMMENT '动作描述',
  amount        INT           NOT NULL DEFAULT 0      COMMENT '变动数量，正为收入',
  status        VARCHAR(20)   NOT NULL DEFAULT '已完成' COMMENT '状态',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发生时间',
  PRIMARY KEY (id),
  KEY idx_bean_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='谱豆流水表';

-- ============================================================
-- 表 13  zjh_content_block  内容块表
-- 说明：分类、歌手、轮播、榜单、个人资料、练琴统计等结构性数据
--       以 JSON 整块存储，接口按 block_key 原样返回，
--       保证与页面既有的 data/*.json 结构完全一致
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_content_block (
  block_key     VARCHAR(40)   NOT NULL COMMENT '块标识，如 categories',
  payload       JSON          NOT NULL COMMENT '整块 JSON 数据',
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (block_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='内容块表';

-- ============================================================
-- 表 14  zjh_verify_code  验证码表
-- 说明：手机号 / 邮箱验证码登录与注册共用；
--       演示环境不接短信网关，验证码在校验通过后立刻置 used=1，
--       并设置 5 分钟有效期，避免重复使用
-- ============================================================
CREATE TABLE IF NOT EXISTS zjh_verify_code (
  id            INT           NOT NULL AUTO_INCREMENT COMMENT '主键',
  account       VARCHAR(60)   NOT NULL                COMMENT '手机号或邮箱',
  code          CHAR(6)       NOT NULL                COMMENT '6 位数字验证码',
  scene         VARCHAR(20)   NOT NULL DEFAULT 'login' COMMENT '场景：login / register',
  expires_at    DATETIME      NOT NULL                COMMENT '过期时间',
  used          TINYINT       NOT NULL DEFAULT 0      COMMENT '1 已使用',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  PRIMARY KEY (id),
  KEY idx_code_account (account, scene),
  KEY idx_code_expire (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='验证码表';
