/* ============================================================
 * 有谱么 APP 复刻 · 社区动态模型（models 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：zjh_post 表的读写：前台列表/详情、后台审核与增删改查
 * 说明：payload 中保留原始评论楼层，前台可直接渲染评论区
 * ============================================================ */

'use strict';

const db = require('../config/db');

/* 行 → 前台对象：评论数组从 payload 还原 */
function fromRow(row) {
  let payload = {};
  try {
    payload = typeof row.payload === 'string' ? JSON.parse(row.payload) : (row.payload || {});
  } catch (err) { payload = {}; }

  const comments = Array.isArray(payload.comments) ? payload.comments : [];
  return Object.assign({}, payload, {
    id: row.id,
    user: payload.user || { name: row.user_name, avatar: row.avatar },
    topic: row.topic,
    text: row.content,
    likes: row.likes,
    comments: comments,
    pinned: row.pinned,
    status: row.status
  });
}

/* 行 → 后台对象：字段名换成前端表格使用的驼峰命名 */
function toAdminItem(row) {
  return {
    id: row.id, userName: row.user_name, avatar: row.avatar, topic: row.topic,
    content: row.content, likes: row.likes, comments: row.comments,
    status: row.status, pinned: row.pinned, createdAt: row.created_at
  };
}

/* 前台列表：只返回正常状态，置顶优先 */
async function listPublic(keyword) {
  const where = ['status = 1'];
  const params = [];

  if (keyword) {
    where.push('(content LIKE ? OR user_name LIKE ?)');
    params.push('%' + keyword + '%', '%' + keyword + '%');
  }

  const rows = await db.query(
    'SELECT * FROM zjh_post WHERE ' + where.join(' AND ') + ' ORDER BY pinned DESC, id DESC',
    params
  );
  return rows.map(fromRow);
}

async function findById(id) {
  const rows = await db.query('SELECT * FROM zjh_post WHERE id = ? LIMIT 1', [id]);
  return rows.length ? fromRow(rows[0]) : null;
}

async function exists(id) {
  const rows = await db.query('SELECT id FROM zjh_post WHERE id = ? LIMIT 1', [id]);
  return rows.length > 0;
}

/* 后台列表：置顶优先，其次按时间倒序 */
async function listAdmin(keyword, pager) {
  const where = [];
  const params = [];

  if (keyword) {
    where.push('(content LIKE ? OR user_name LIKE ? OR topic LIKE ?)');
    params.push('%' + keyword + '%', '%' + keyword + '%', '%' + keyword + '%');
  }
  const whereSql = where.length ? ' WHERE ' + where.join(' AND ') : '';

  const totalRows = await db.query('SELECT COUNT(*) AS cnt FROM zjh_post' + whereSql, params);
  const rows = await db.query(
    'SELECT * FROM zjh_post' + whereSql + ' ORDER BY pinned DESC, id DESC LIMIT ? OFFSET ?',
    params.concat([pager.pageSize, pager.offset])
  );
  return { rows: rows.map(toAdminItem), total: totalRows[0].cnt };
}

/* 后台统计用：动态总数与隐藏数 */
async function stats() {
  const rows = await db.query('SELECT COUNT(*) AS total, SUM(status = 0) AS hidden FROM zjh_post');
  return rows[0];
}

/* 新增：返回新行，便于控制器直接回传作者与时间 */
async function create(data) {
  const result = await db.query(
    'INSERT INTO zjh_post (user_name, avatar, topic, content, likes, comments, status, pinned, payload) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)',
    [
      data.userName, data.avatar, data.topic, data.content,
      data.likes, data.comments, data.status, data.pinned
    ]
  );
  const rows = await db.query('SELECT * FROM zjh_post WHERE id = ?', [result.insertId]);
  return rows[0];
}

/* 按字段对象更新，返回受影响行数 */
async function updateFields(id, fields) {
  const columns = Object.keys(fields);
  if (!columns.length) { return 0; }

  const sets = columns.map(function (key) { return key + ' = ?'; });
  const params = columns.map(function (key) { return fields[key]; });

  const result = await db.query(
    'UPDATE zjh_post SET ' + sets.join(', ') + ' WHERE id = ?', params.concat([id])
  );
  return result.affectedRows;
}

async function remove(id) {
  const result = await db.query('DELETE FROM zjh_post WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  fromRow: fromRow,
  toAdminItem: toAdminItem,
  listPublic: listPublic,
  findById: findById,
  exists: exists,
  listAdmin: listAdmin,
  stats: stats,
  create: create,
  updateFields: updateFields,
  remove: remove
};
