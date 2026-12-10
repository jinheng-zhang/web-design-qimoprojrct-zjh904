/* ============================================================
 * 有谱么 APP 复刻 · AI 接口路由
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：提供 /api/ai/* 系列接口，统一 { code, msg, data } 响应格式
 * ============================================================ */

'use strict';

const express = require('express');
const router = express.Router();

const llm = require('../services/llm');
const prompts = require('../services/prompt');
const contextService = require('../services/context');
const structured = require('../services/structured');
const rag = require('../services/rag');
const db = require('../config/db');

/* ============================================================
 * 功能名称：获取可用模型平台
 * 作用：为前端下拉框提供硅基流动 / 七牛云等选项
 * 关键实现思路：只返回公开参数，绝不返回 API Key
 * ============================================================ */
router.get('/platforms', function (req, res) {
  const current = llm.resolvePlatform();
  res.json({
    code: 0,
    msg: 'ok',
    data: {
      platforms: llm.listPlatforms(),
      /* 只下发公开信息：不含 apiKey 字段，密钥永不出服务端 */
      current: current.publicInfo,
      contextBudget: contextService.TOKEN_BUDGET,
      keepRounds: contextService.KEEP_ROUNDS
    }
  });
});

/* ============================================================
 * 功能名称：AI 聊天接口
 * 作用：接收前端消息，组装上下文后转发给大模型
 * 关键实现思路：从数据库取该会话的历史消息，
 *               超预算时压缩为摘要，只把最近若干轮发给模型
 * ============================================================ */
router.post('/chat', async function (req, res) {
  const body = req.body || {};
  const question = String(body.message || body.question || '').trim();
  const sessionId = body.sessionId ? Number(body.sessionId) : null;
  const platform = body.platform || undefined;
  const persona = body.persona || 'assistant';

  if (!question) {
    return res.json({ code: 4001, msg: '消息内容不能为空', data: null });
  }
  if (question.length > 2000) {
    return res.json({ code: 4002, msg: '消息过长，请控制在 2000 字以内', data: null });
  }

  try {
    /* 第一步：确定系统提示词 */
    let systemPrompt = prompts.CHAT_SYSTEM_PROMPT;
    if (persona === 'service') { systemPrompt = prompts.SERVICE_SYSTEM_PROMPT; }

    /* 第二步：读取历史消息 */
    let history = [];
    let summary = '';
    if (sessionId && db.isReady()) {
      const rows = await db.query(
        'SELECT role, content, compressed FROM zjh_ai_message WHERE session_id = ? ORDER BY id ASC',
        [sessionId]
      );
      history = rows.map(function (r) { return { role: r.role, content: r.content }; });
      const sess = await db.query('SELECT summary FROM zjh_ai_session WHERE id = ?', [sessionId]);
      if (sess.length && sess[0].summary) { summary = sess[0].summary; }
    }

    /* 第三步：组装 messages（含压缩） */
    const messages = await contextService.buildMessages({
      systemPrompt: systemPrompt,
      history: history,
      question: question,
      summary: summary
    });

    /* 第四步：转发大模型 */
    const result = await llm.chat({ messages: messages, platform: platform });
    if (result.code !== 0) {
      return res.json({ code: result.code, msg: result.msg, data: null });
    }

    const reply = result.data.content;
    const usage = contextService.measure(messages);

    /* 第五步：落库 */
    let newSessionId = sessionId;
    if (db.isReady()) {
      if (!newSessionId) {
        const title = question.slice(0, 20) + (question.length > 20 ? '…' : '');
        const ins = await db.query(
          'INSERT INTO zjh_ai_session (title, platform, model, scene, message_count, round_count) VALUES (?, ?, ?, ?, 0, 0)',
          [title, result.data.platform, result.data.model, 'chat']
        );
        newSessionId = ins.insertId;
      }
      await db.query(
        'INSERT INTO zjh_ai_message (session_id, role, content, tokens) VALUES (?, ?, ?, ?)',
        [newSessionId, 'user', question, llm.estimateTokens(question)]
      );
      await db.query(
        'INSERT INTO zjh_ai_message (session_id, role, content, tokens) VALUES (?, ?, ?, ?)',
        [newSessionId, 'assistant', reply, llm.estimateTokens(reply)]
      );
      await db.query(
        'UPDATE zjh_ai_session SET message_count = message_count + 2, round_count = round_count + 1, platform = ?, model = ? WHERE id = ?',
        [result.data.platform, result.data.model, newSessionId]
      );
    }

    res.json({
      code: 0,
      msg: 'ok',
      data: {
        reply: reply,
        sessionId: newSessionId,
        model: result.data.model,
        platform: result.data.platform,
        mocked: result.data.mocked,
        usage: usage,
        promptPreview: messages.map(function (m) { return m.role + ': ' + String(m.content).slice(0, 80); })
      }
    });
  } catch (err) {
    console.error('[聊天接口异常] ' + err.message);
    res.json({ code: 5000, msg: '聊天接口异常：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：流式聊天接口
 * 作用：以 SSE 方式逐块推送模型增量内容
 * 关键实现思路：Content-Type 设为 text/event-stream，
 *               每次收到 delta 就 write 一条 data 事件并及时 flush
 * ============================================================ */
router.post('/chat/stream', async function (req, res) {
  const body = req.body || {};
  const question = String(body.message || '').trim();
  const platform = body.platform || undefined;

  if (!question) {
    return res.json({ code: 4001, msg: '消息内容不能为空', data: null });
  }

  const target = llm.resolvePlatform(platform);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders && res.flushHeaders();

  const write = function (event, data) {
    res.write('event: ' + event + '\n');
    res.write('data: ' + JSON.stringify(data) + '\n\n');
  };

  try {
    const messages = [
      { role: 'system', content: prompts.CHAT_SYSTEM_PROMPT },
      { role: 'user', content: question }
    ];

    if (target.mock) {
      const mock = require('../services/llm');
      const text = '（Mock 模式）关于「' + question.slice(0, 30) + '」：' +
        '已收到你的问题。请在 backend/.env 中配置 SILICONFLOW_API_KEY 后即可获得真实模型回答。';
      for (let i = 0; i < text.length; i += 8) {
        write('message', { delta: text.substr(i, 8) });
        await new Promise(function (r) { setTimeout(r, 30); });
      }
      write('done', { finish: 'stop' });
      return res.end();
    }

    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, Number(process.env.LLM_TIMEOUT_MS || 60000));

    const resp = await fetch(target.baseUrl + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + target.apiKey },
      body: JSON.stringify({
        model: target.model,
        messages: messages,
        temperature: Number(process.env.LLM_TEMPERATURE || 0.7),
        max_tokens: Number(process.env.LLM_MAX_TOKENS || 2048),
        stream: true
      }),
      signal: controller.signal
    });

    if (!resp.ok) {
      write('error', { msg: '大模型返回 HTTP ' + resp.status });
      return res.end();
    }

    /* 逐行解析 SSE 数据块 */
    const reader = resp.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) { break; }
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n');
      buffer = parts.pop();
      parts.forEach(function (line) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.indexOf('data:') !== 0) { return; }
        const payload = trimmed.slice(5).trim();
        if (payload === '[DONE]') { write('done', { finish: 'stop' }); return; }
        try {
          const json = JSON.parse(payload);
          const delta = json.choices && json.choices[0] && json.choices[0].delta && json.choices[0].delta.content;
          if (delta) { write('message', { delta: delta }); }
        } catch (e) { /* 忽略不完整行 */ }
      });
    }

    clearTimeout(timer);
    write('done', { finish: 'stop' });
    res.end();
  } catch (err) {
    write('error', { msg: err.name === 'AbortError' ? '大模型响应超时' : err.message });
    res.end();
  }
});

/* ============================================================
 * 功能名称：知识库问答接口
 * 作用：先检索 Top-K 片段，再让模型基于片段作答并标注引用来源
 * 关键实现思路：检索片段拼进 system 提示词，
 *               返回值中同时给出引用列表供前端渲染
 * ============================================================ */
router.post('/rag', async function (req, res) {
  const body = req.body || {};
  const question = String(body.question || '').trim();
  const topK = Number(body.topK || 3);
  const platform = body.platform || undefined;

  if (!question) {
    return res.json({ code: 4001, msg: '问题不能为空', data: null });
  }

  try {
    /* 第一步：检索相关片段 */
    const chunks = await rag.search(question, topK);

    /* 第二步：拼装上下文 */
    const contextText = prompts.buildRagContext(chunks);
    const messages = [
      { role: 'system', content: prompts.RAG_SYSTEM_PROMPT + '\n\n【知识库片段】\n' + contextText },
      { role: 'user', content: question }
    ];

    /* 第三步：调用模型 */
    const result = await llm.chat({ messages: messages, platform: platform, temperature: 0.3 });
    if (result.code !== 0) {
      return res.json({ code: result.code, msg: result.msg, data: null });
    }

    res.json({
      code: 0,
      msg: 'ok',
      data: {
        answer: result.data.content,
        citations: chunks.map(function (c, i) {
          return {
            index: i + 1,
            filename: c.filename,
            chunkIndex: c.chunk_index,
            snippet: String(c.content).slice(0, 80),
            score: c.score
          };
        }),
        model: result.data.model,
        platform: result.data.platform,
        mocked: result.data.mocked
      }
    });
  } catch (err) {
    console.error('[知识库问答异常] ' + err.message);
    res.json({ code: 5000, msg: '知识库问答异常：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：评论情感分析接口
 * 作用：把自然语言评论转成符合约定的结构化 JSON
 * 关键实现思路：调用 structured.analyze，内部完成解析、校验、重试与兜底
 * ============================================================ */
router.post('/review', async function (req, res) {
  const body = req.body || {};
  const text = String(body.text || body.comment || '').trim();
  const platform = body.platform || undefined;

  if (!text) {
    return res.json({ code: 4001, msg: '评论内容不能为空', data: null });
  }
  if (text.length > 1000) {
    return res.json({ code: 4002, msg: '评论内容过长，请控制在 1000 字以内', data: null });
  }

  try {
    const result = await structured.analyze(text, { platform: platform });
    res.json({ code: 0, msg: 'ok', data: result.data });
  } catch (err) {
    console.error('[情感分析异常] ' + err.message);
    res.json({ code: 5000, msg: '情感分析异常：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：查询历史分析结果
 * 作用：返回最近的分析记录
 * ============================================================ */
router.get('/review/list', async function (req, res) {
  try {
    const rows = await structured.listResults(req.query.limit || 20);
    res.json({ code: 0, msg: 'ok', data: { list: rows } });
  } catch (err) {
    res.json({ code: 5000, msg: '查询失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：提示词对比实验
 * 作用：用不同 system prompt 调用同一问题，对比输出差异
 * 关键实现思路：并行发起多次调用，返回各自回答供前端并排展示
 * ============================================================ */
router.post('/compare', async function (req, res) {
  const body = req.body || {};
  const question = String(body.question || '').trim();
  const platform = body.platform || undefined;

  if (!question) {
    return res.json({ code: 4001, msg: '问题不能为空', data: null });
  }

  const variants = [
    { label: '通用助手', prompt: '你是一个有用的助手。' },
    { label: '曲谱顾问（严格）', prompt: prompts.CHAT_SYSTEM_PROMPT },
    { label: '在线客服（限三类问题）', prompt: prompts.SERVICE_SYSTEM_PROMPT }
  ];

  try {
    const results = await Promise.all(variants.map(function (v) {
      return llm.chat({
        messages: [{ role: 'system', content: v.prompt }, { role: 'user', content: question }],
        platform: platform,
        temperature: 0.7
      }).then(function (r) {
        return {
          label: v.label,
          ok: r.code === 0,
          content: r.code === 0 ? r.data.content : r.msg,
          tokens: r.code === 0 ? (r.data.usage && r.data.usage.completion_tokens) : 0
        };
      });
    }));
    res.json({ code: 0, msg: 'ok', data: { question: question, variants: results } });
  } catch (err) {
    res.json({ code: 5000, msg: '对比实验失败：' + err.message, data: null });
  }
});

module.exports = router;
