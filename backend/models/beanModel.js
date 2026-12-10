/* ============================================================
 * 有谱么 APP 复刻 · 谱豆流水模型（models 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：zjh_bean_log 表的读写：后台列表/搜索、补发、修改、删除
 * 说明：流水与用户联表取昵称，列表按 id 倒序（最新在前）
 * ============================================================ */

'use strict';

const db = require('../config/db');

function toItem(row) {
  return {
    id: row.id, userId: row.user_id, action: row.action, amount: row.amount,
    status: row.status, nickname: row.nickname || '—', createdAt: row.created_at
  };
}

/* 后台列表：关键词同时匹配流水动作、用户昵称与状态 */
async function listAdmin(keyword, pager) {
  const where = [];
  const params = [];

  if (keyword) {
    where.push('(b.action LIKE ? OR u.nickname LIKE ? OR b.status LIKE ?)');
    params.push('%' + keyword + '%', '%' + keyword + '%', '%' + keyword + '%');
  }
  const whereSql = where.length ? ' WHERE ' + where.join(' AND ') : '';

  const totalRows = await db.query(
    'SELECT COUNT(*) AS cnt FROM zjh_bean_log b LEFT JOIN zjh_user u ON u.id = b.user_id' + whereSql,
    params
  );
  const rows = await db.query(
    'SELECT b.id, b.user_id, b.action, b.amount, b.status, b.created_at, u.nickname ' +
    'FROM zjh_bean_log b LEFT JOIN zjh_user u ON u.id = b.user_id' + whereSql +
    ' ORDER BY b.id DESC LIMIT ? OFFSET ?',
    params.concat([pager.pageSize, pager.offset])
  );
  return { rows: rows.map(toItem), total: totalRows[0].cnt };
}

async function exists(id) {
  const rows = await db.query('SELECT id FROM zjh_bean_log WHERE id = ? LIMIT 1', [id]);
  return rows.length > 0;
}

async function create(userId, action, amount, status) {
  const result = await db.query(
    'INSERT INTO zjh_bean_log (user_id, action, amount, status) VALUES (?, ?, ?, ?)',
    [userId, action, amount, status]
  );
  return result.insertId;
}

async function updateFields(id, fields) {
  const columns = Object.keys(fields);
  if (!columns.length) { return 0; }

  const sets = columns.map(function (key) { return key + ' = ?'; });
  const params = columns.map(function (key) { return fields[key]; });

  const result = await db.query(
    'UPDATE zjh_bean_log SET ' + sets.join(', ') + ' WHERE id = ?', params.concat([id])
  );
  return result.affectedRows;
}

async function remove(id) {
  const result = await db.query('DELETE FROM zjh_bean_log WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  toItem: toItem,
  listAdmin: listAdmin,
  exists: exists,
  create: create,
  updateFields: updateFields,
  remove: remove
};
