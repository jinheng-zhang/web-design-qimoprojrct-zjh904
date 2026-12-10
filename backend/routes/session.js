/* ============================================================
 * 有谱么 APP 复刻 · 会话管理接口路由
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：提供会话列表、新建、重命名、删除与历史消息回放
 * ============================================================ */

'use strict';

const express = require('express');
const router = express.Router();
const db = require('../config/db');

/* ============================================================
 * 功能名称：获取会话列表
 * 作用：按更新时间倒序返回全部会话
 * 关键实现思路：同时带出最近一条消息摘要，便于前端渲染列表
 * ============================================================ */
router.get('/', async function (req, res) {
  try {
    if (!db.isReady()) {
      return res.json({ code: 0, msg: 'ok', data: { list: [], total: 0, dbReady: false } });
    }
    const list = await db.query(
      'SELECT s.id, s.title, s.platform, s.model, s.scene, s.message_count, s.round_count, s.created_at, s.updated_at, ' +
      '(SELECT m.content FROM zjh_ai_message m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) AS last_message ' +
      'FROM zjh_ai_session s ORDER BY s.updated_at DESC'
    );
    res.json({ code: 0, msg: 'ok', data: { list: list, total: list.length, dbReady: true } });
  } catch (err) {
    res.json({ code: 5000, msg: '查询失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：新建会话
 * 作用：创建一个空会话，可指定标题与场景
 * ============================================================ */
router.post('/', async function (req, res) {
  const body = req.body || {};
  const title = String(body.title || '新的对话').slice(0, 60);
  const scene = String(body.scene || 'chat');

  if (!db.isReady()) {
    return res.json({ code: 0, msg: 'ok', data: { id: null, title: title, scene: scene, dbReady: false } });
  }
  try {
    const rows = await db.query(
      'INSERT INTO zjh_ai_session (title, platform, model, scene) VALUES (?, ?, ?, ?)',
      [title, body.platform || 'siliconflow', body.model || '', scene]
    );
    res.json({ code: 0, msg: 'ok', data: { id: rows.insertId, title: title, scene: scene, dbReady: true } });
  } catch (err) {
    res.json({ code: 5000, msg: '新建失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：重命名会话
 * 作用：更新会话标题
 * ============================================================ */
router.patch('/:id', async function (req, res) {
  const title = String((req.body || {}).title || '').trim();
  if (!title) {
    return res.json({ code: 4001, msg: '标题不能为空', data: null });
  }
  if (!db.isReady()) {
    return res.json({ code: 0, msg: 'ok', data: { id: Number(req.params.id), title: title, dbReady: false } });
  }
  try {
    await db.query('UPDATE zjh_ai_session SET title = ? WHERE id = ?', [title.slice(0, 60), Number(req.params.id)]);
    res.json({ code: 0, msg: 'ok', data: { id: Number(req.params.id), title: title, dbReady: true } });
  } catch (err) {
    res.json({ code: 5000, msg: '重命名失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：删除会话
 * 作用：删除会话及其全部消息
 * 关键实现思路：先删消息再删会话，避免残留孤儿记录
 * ============================================================ */
router.delete('/:id', async function (req, res) {
  const id = Number(req.params.id);
  if (!db.isReady()) {
    return res.json({ code: 0, msg: 'ok', data: { deleted: 0, dbReady: false } });
  }
  try {
    await db.query('DELETE FROM zjh_ai_message WHERE session_id = ?', [id]);
    const res2 = await db.query('DELETE FROM zjh_ai_session WHERE id = ?', [id]);
    res.json({ code: 0, msg: 'ok', data: { deleted: res2.affectedRows, dbReady: true } });
  } catch (err) {
    res.json({ code: 5000, msg: '删除失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：回放历史消息
 * 作用：按会话 ID 返回全部消息，用于历史记录加载
 * ============================================================ */
router.get('/:id/messages', async function (req, res) {
  const id = Number(req.params.id);
  if (!db.isReady()) {
    return res.json({ code: 0, msg: 'ok', data: { list: [], dbReady: false } });
  }
  try {
    const list = await db.query(
      'SELECT id, role, content, tokens, created_at FROM zjh_ai_message WHERE session_id = ? ORDER BY id ASC',
      [id]
    );
    res.json({ code: 0, msg: 'ok', data: { list: list, dbReady: true } });
  } catch (err) {
    res.json({ code: 5000, msg: '查询失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：清空历史压缩摘要
 * 作用：手动触发一次历史压缩，验证压缩效果
 * 关键实现思路：取出该会话早期消息交给压缩服务，摘要写回会话表
 * ============================================================ */
router.post('/:id/compress', async function (req, res) {
  const id = Number(req.params.id);
  if (!db.isReady()) {
    return res.json({ code: 4003, msg: '数据库未连接，无法执行压缩', data: null });
  }
  try {
    const contextService = require('../services/context');
    const rows = await db.query(
      'SELECT role, content FROM zjh_ai_message WHERE session_id = ? ORDER BY id ASC',
      [id]
    );
    const history = rows.map(function (r) { return { role: r.role, content: r.content }; });
    const recent = contextService.takeRecentRounds(history, contextService.KEEP_ROUNDS);
    const older = history.slice(0, history.length - recent.length);
    if (!older.length) {
      return res.json({ code: 0, msg: 'ok', data: { summary: '', compressedCount: 0, reason: '历史长度未超过压缩阈值' } });
    }
    const summary = await contextService.compressHistory(older, '');
    await db.query('UPDATE zjh_ai_session SET summary = ? WHERE id = ?', [summary, id]);
    res.json({ code: 0, msg: 'ok', data: { summary: summary, compressedCount: older.length } });
  } catch (err) {
    res.json({ code: 5000, msg: '压缩失败：' + err.message, data: null });
  }
});

module.exports = router;
