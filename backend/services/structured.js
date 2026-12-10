/* ============================================================
 * 有谱么 APP 复刻 · 结构化输出校验服务
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：Harness Engineering 方向的核心
 *       负责解析模型返回的 JSON、校验字段与类型、失败重试与兜底
 * ============================================================ */

'use strict';

const llm = require('./llm');
const prompts = require('./prompt');

/* 允许的取值白名单 */
const VALID_SENTIMENT = ['positive', 'neutral', 'negative'];
const VALID_ENTITY_TYPE = ['brand', 'product', 'feature', 'person'];

/* ============================================================
 * 功能名称：从模型输出中提取 JSON
 * 作用：模型可能返回带 Markdown 代码块的 JSON，需先剥壳
 * 关键实现思路：依次尝试直接 parse → 提取首个 {...} 片段 → 去掉围栏再 parse
 * ============================================================ */
function extractJson(raw) {
  if (!raw) { return { ok: false, reason: '模型返回为空' }; }
  let text = String(raw).trim();

  /* 去掉 ```json ... ``` 围栏 */
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) { text = fence[1].trim(); }

  try {
    return { ok: true, data: JSON.parse(text) };
  } catch (e) { /* 继续尝试括号截取 */ }

  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end > start) {
    const slice = text.slice(start, end + 1);
    try {
      return { ok: true, data: JSON.parse(slice) };
    } catch (e2) {
      return { ok: false, reason: 'JSON 解析失败：' + e2.message };
    }
  }
  return { ok: false, reason: '模型输出中未找到 JSON 对象' };
}

/* ============================================================
 * 功能名称：字段与类型校验
 * 作用：确保结构化结果符合约定的 JSON Schema
 * 关键实现思路：逐字段检查类型与取值范围，缺失字段用兜底值补齐，
 *               严重不合法（情感极性非法）时判定为校验失败
 * ============================================================ */
function validate(data) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, errors: ['返回结果不是 JSON 对象'] };
  }

  const sentiment = String(data.sentiment || '').toLowerCase();
  if (!sentiment) {
    errors.push('缺少字段 sentiment');
  } else if (VALID_SENTIMENT.indexOf(sentiment) === -1) {
    errors.push('sentiment 取值非法：' + data.sentiment);
  }

  const confidence = Number(data.confidence);
  if (isNaN(confidence)) {
    errors.push('confidence 不是数字');
  } else if (confidence < 0 || confidence > 1) {
    errors.push('confidence 超出 0~1 范围：' + data.confidence);
  }

  if (data.aspects !== undefined && !Array.isArray(data.aspects)) {
    errors.push('aspects 不是数组');
  }

  if (data.entities !== undefined && !Array.isArray(data.entities)) {
    errors.push('entities 不是数组');
  } else if (Array.isArray(data.entities)) {
    data.entities.forEach(function (ent) {
      if (!ent || typeof ent.name !== 'string') { errors.push('entities 中存在缺少 name 的项'); }
      else if (ent.type && VALID_ENTITY_TYPE.indexOf(String(ent.type)) === -1) {
        errors.push('entities.type 取值非法：' + ent.type);
      }
    });
  }

  if (data.summary !== undefined && typeof data.summary !== 'string') {
    errors.push('summary 不是字符串');
  }

  if (data.need_review !== undefined && typeof data.need_review !== 'boolean') {
    errors.push('need_review 不是布尔值');
  }

  return { valid: errors.length === 0, errors: errors };
}

/* ============================================================
 * 功能名称：归一化并补齐兜底值
 * 作用：把通过校验的结果整理为固定形状的对象
 * 关键实现思路：低置信度强制标记 need_review，
 *               缺失的数组与字符串使用安全默认值
 * ============================================================ */
function normalize(data) {
  const confidence = Math.max(0, Math.min(1, Number(data.confidence || 0)));
  const entities = (Array.isArray(data.entities) ? data.entities : [])
    .filter(function (e) { return e && typeof e.name === 'string'; })
    .slice(0, 5)
    .map(function (e) {
      return {
        name: String(e.name).slice(0, 40),
        type: VALID_ENTITY_TYPE.indexOf(String(e.type)) !== -1 ? String(e.type) : 'feature'
      };
    });

  return {
    sentiment: VALID_SENTIMENT.indexOf(String(data.sentiment).toLowerCase()) !== -1
      ? String(data.sentiment).toLowerCase() : 'neutral',
    confidence: confidence,
    aspects: (Array.isArray(data.aspects) ? data.aspects : ['内容质量'])
      .map(function (a) { return String(a).slice(0, 20); })
      .slice(0, 3),
    entities: entities,
    summary: String(data.summary || '（模型未给出摘要）').slice(0, 60),
    need_review: confidence < 0.6 ? true : !!data.need_review
  };
}

/* ============================================================
 * 功能名称：兜底结果
 * 作用：模型完全不可用时返回结构合法的保底数据
 * 关键实现思路：按简单情感词典做一次本地判断，
 *               保证前端始终能拿到符合 Schema 的 JSON
 * ============================================================ */
function fallbackResult(text) {
  const negative = ['不好', '失望', '打不开', '差', '慢', '无法', '没用', '错误', '卡', '难用'];
  const positive = ['好', '清晰', '喜欢', '不错', '方便', '推荐', '快', '好用', '准确', '赞'];
  const str = String(text || '');
  const negHits = negative.filter(function (w) { return str.indexOf(w) !== -1; });
  const posHits = positive.filter(function (w) { return str.indexOf(w) !== -1; });

  let sentiment = 'neutral';
  if (negHits.length > posHits.length) { sentiment = 'negative'; }
  else if (posHits.length > negHits.length) { sentiment = 'positive'; }

  return {
    sentiment: sentiment,
    confidence: 0.45,
    aspects: ['内容质量'],
    entities: [],
    summary: '模型调用失败，已按本地规则给出初步判断，请人工复核。',
    need_review: true
  };
}

/* ============================================================
 * 功能名称：评论情感分析主流程
 * 作用：调用模型 → 解析 → 校验 → 失败重试 → 兜底 → 落库
 * 关键实现思路：最多重试 2 次，每次在 user 消息后追加纠正指令，
 *               仍失败则使用本地兜底结果，全流程保证返回合法 JSON
 * ============================================================ */
async function analyze(text, options) {
  const opts = options || {};
  const maxRetry = Number(opts.maxRetry || 2);
  const platform = opts.platform;
  let retryCount = 0;
  let rawOutput = '';
  let lastErrors = [];

  while (retryCount <= maxRetry) {
    const messages = [
      { role: 'system', content: prompts.REVIEW_SYSTEM_PROMPT },
      { role: 'user', content: String(text) }
    ];
    /* 重试时追加纠正指令，帮助模型回到约定格式 */
    if (retryCount > 0) {
      messages.push({
        role: 'user',
        content: '上一次输出不符合约定格式（' + lastErrors.join('；') + '）。请只输出符合约定结构的 JSON，不要任何多余文字。'
      });
    }

    const resp = await llm.chat({ messages: messages, platform: platform, temperature: 0.2, maxTokens: 800 });
    if (resp.code !== 0) {
      lastErrors = [resp.msg];
      retryCount += 1;
      continue;
    }

    rawOutput = resp.data.content;
    const parsed = extractJson(rawOutput);
    if (!parsed.ok) {
      lastErrors = [parsed.reason];
      retryCount += 1;
      continue;
    }

    const checked = validate(parsed.data);
    if (!checked.valid) {
      lastErrors = checked.errors;
      retryCount += 1;
      continue;
    }

    const normalized = normalize(parsed.data);
    await saveResult(text, normalized, rawOutput, retryCount);
    return {
      code: 0,
      msg: 'ok',
      data: {
        result: normalized,
        retryCount: retryCount,
        rawOutput: rawOutput,
        mocked: resp.data.mocked,
        model: resp.data.model,
        platform: resp.data.platform
      }
    };
  }

  /* 全部重试失败 → 本地兜底 */
  const fb = fallbackResult(text);
  await saveResult(text, fb, rawOutput, retryCount);
  return {
    code: 0,
    msg: 'ok',
    data: {
      result: fb,
      retryCount: retryCount,
      rawOutput: rawOutput,
      fallback: true,
      errors: lastErrors,
      model: 'local-fallback'
    }
  };
}

/* ============================================================
 * 功能名称：落库分析结果
 * 作用：把结构化结果写入 zjh_review_result
 * ============================================================ */
async function saveResult(sourceText, result, rawOutput, retryCount) {
  const db = require('../config/db');
  if (!db.isReady()) { return; }
  try {
    await db.query(
      'INSERT INTO zjh_review_result (source_text, sentiment, confidence, aspects, entities, summary, need_review, retry_count, raw_output) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        String(sourceText).slice(0, 1000),
        result.sentiment,
        result.confidence,
        result.aspects.join(','),
        JSON.stringify(result.entities),
        result.summary,
        result.need_review ? 1 : 0,
        retryCount || 0,
        String(rawOutput || '').slice(0, 4000)
      ]
    );
  } catch (err) {
    console.warn('[分析结果落库失败] ' + err.message);
  }
}

/* ============================================================
 * 功能名称：查询历史分析结果
 * 作用：返回最近的 N 条分析记录，用于前端历史列表
 * ============================================================ */
async function listResults(limit) {
  const db = require('../config/db');
  if (!db.isReady()) { return []; }
  return db.query(
    'SELECT id, source_text, sentiment, confidence, aspects, entities, summary, need_review, retry_count, created_at ' +
    'FROM zjh_review_result ORDER BY id DESC LIMIT ?',
    [Number(limit || 20)]
  );
}

module.exports = {
  analyze: analyze,
  extractJson: extractJson,
  validate: validate,
  normalize: normalize,
  fallbackResult: fallbackResult,
  listResults: listResults
};
