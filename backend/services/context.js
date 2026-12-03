/* ============================================================
 * 有谱么 APP 复刻 · 上下文管理与历史压缩服务
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：多轮对话的 Token 预算控制与历史压缩
 *       策略：保留最近 N 轮原文，更早的对话压缩为一段摘要
 * ============================================================ */

'use strict';

const llm = require('./llm');
const prompts = require('./prompt');

/* 上下文窗口预算（按字符折算的 Token 估算值） */
const TOKEN_BUDGET = Number(process.env.LLM_CONTEXT_BUDGET || 4000);
/* 保留最近多少轮原文 */
const KEEP_ROUNDS = Number(process.env.LLM_KEEP_ROUNDS || 4);

/* ============================================================
 * 功能名称：组装上下文
 * 作用：把系统提示词、历史消息与新问题组装成 messages 数组
 * 关键实现思路：先放 system；再判断历史是否超预算，
 *               超出则用摘要替换早期消息，只保留最近 KEEP_ROUNDS 轮
 * ============================================================ */
async function buildMessages(options) {
  const systemPrompt = options.systemPrompt || prompts.CHAT_SYSTEM_PROMPT;
  const history = options.history || [];
  const newQuestion = options.question || '';

  /* 第一步：先按「最近 KEEP_ROUNDS 轮原文」估算预算 */
  const recent = takeRecentRounds(history, KEEP_ROUNDS);
  const recentTokens = llm.estimateTokens(systemPrompt) +
    recent.reduce(function (sum, m) { return sum + llm.estimateTokens(m.content) + 4; }, 0);

  const messages = [{ role: 'system', content: systemPrompt }];

  /* 第二步：预算充足时保留全部历史 */
  if (recentTokens <= TOKEN_BUDGET || recent.length === history.length) {
    history.forEach(function (m) {
      messages.push({ role: m.role, content: m.content });
    });
  } else {
    /* 第三步：超预算时压缩早期历史为摘要 */
    const older = history.slice(0, history.length - recent.length);
    const summary = await compressHistory(older, options.summary);
    if (summary) {
      messages.push({ role: 'system', content: '【早期对话摘要】\n' + summary });
    }
    recent.forEach(function (m) {
      messages.push({ role: m.role, content: m.content });
    });
  }

  /* 最后追加本轮用户输入 */
  if (newQuestion) {
    messages.push({ role: 'user', content: newQuestion });
  }
  return messages;
}

/* ============================================================
 * 功能名称：截取最近若干轮
 * 作用：从历史消息尾部取最近 KEEP_ROUNDS 轮（1 轮 = user + assistant）
 * 关键实现思路：以消息条数近似轮数，保证 user/assistant 配对不被拆开
 * ============================================================ */
function takeRecentRounds(history, rounds) {
  const keep = rounds * 2;
  if (history.length <= keep) { return history.slice(); }
  /* 尽量让切片从 user 消息开始 */
  let start = history.length - keep;
  if (history[start] && history[start].role === 'assistant') { start += 1; }
  return history.slice(start);
}

/* ============================================================
 * 功能名称：压缩早期对话
 * 作用：把早期消息交给模型生成 150 字摘要
 * 关键实现思路：调用失败时退化为「拼接前 N 条要点」，
 *               保证压缩流程不会因模型异常而中断整体对话
 * ============================================================ */
async function compressHistory(older, existingSummary) {
  if (!older || !older.length) { return existingSummary || ''; }

  const transcript = older
    .map(function (m) { return (m.role === 'user' ? '用户：' : '助手：') + m.content; })
    .join('\n');

  const result = await llm.chat({
    messages: [
      { role: 'system', content: prompts.COMPRESS_SYSTEM_PROMPT },
      { role: 'user', content: transcript }
    ],
    temperature: 0.2,
    maxTokens: 400
  });

  if (result.code === 0 && result.data && result.data.content) {
    return result.data.content.trim();
  }

  /* 降级方案：直接截取早期用户问题的前若干字 */
  const questions = older
    .filter(function (m) { return m.role === 'user'; })
    .map(function (m) { return m.content; })
    .join('；');
  return '（自动截断摘要）早期讨论要点：' + questions.slice(0, 140);
}

/* ============================================================
 * 功能名称：计算上下文占用
 * 作用：为前端展示 Token 用量与预算提供数据
 * 关键实现思路：按 system + 历史 + 当前问题的 Token 估算求和
 * ============================================================ */
function measure(messages) {
  const used = messages.reduce(function (sum, m) {
    return sum + llm.estimateTokens(m.content) + 4;
  }, 0);
  return {
    tokens: used,
    budget: TOKEN_BUDGET,
    percent: Math.min(100, Math.round((used / TOKEN_BUDGET) * 100))
  };
}

module.exports = {
  buildMessages: buildMessages,
  compressHistory: compressHistory,
  measure: measure,
  takeRecentRounds: takeRecentRounds,
  TOKEN_BUDGET: TOKEN_BUDGET,
  KEEP_ROUNDS: KEEP_ROUNDS
};
