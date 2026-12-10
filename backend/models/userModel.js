/* ============================================================
 * 有谱么 APP 复刻 · 用户模型（models 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：zjh_user 表的读写：按账号/微信查人、注册建号、资料更新、后台增删改查
 * 说明：密码哈希由 services/auth 生成后传入，本层只管字段与 SQL
 * ============================================================ */

'use strict';

const db = require('../config/db');

/* 后台列表字段：不返回 password_hash 等敏感列 */
function toAdminItem(row) {
  return {
    id: row.id,
    account: row.account,
    nickname: row.nickname,
    avatar: row.avatar,
    instrument: row.instrument,
    minutes: row.minutes,
    status: row.status,
    createdAt: row.created_at
  };
}

/* ============================================================
 * 查询
 * ============================================================ */

async function findByAccount(account) {
  const rows = await db.query('SELECT * FROM zjh_user WHERE account = ? LIMIT 1', [account]);
  return rows.length ? rows[0] : null;
}

async function findById(id) {
  const rows = await db.query('SELECT * FROM zjh_user WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

/* 按账号或昵称定位：后台补发谱豆时两种写法都支持 */
async function findByAccountOrNickname(value) {
  const rows = await db.query(
    'SELECT id FROM zjh_user WHERE account = ? OR nickname = ? LIMIT 1', [value, value]
  );
  return rows.length ? rows[0] : null;
}

async function findByWechat(openid) {
  const rows = await db.query('SELECT * FROM zjh_user WHERE wechat_openid = ? LIMIT 1', [openid]);
  return rows.length ? rows[0] : null;
}

/* 账号是否已注册：登录页据此分流到注册或登录 */
async function findBrief(account) {
  const rows = await db.query(
    'SELECT id, nickname, avatar FROM zjh_user WHERE account = ? LIMIT 1', [account]
  );
  return rows.length ? rows[0] : null;
}

/* 后台列表：只列普通用户，按累计练琴时长排序 */
async function listAdmin(keyword, pager) {
  const where = ["role = 'user'"];
  const params = [];

  if (keyword) {
    where.push('(account LIKE ? OR nickname LIKE ? OR instrument LIKE ?)');
    params.push('%' + keyword + '%', '%' + keyword + '%', '%' + keyword + '%');
  }
  const whereSql = ' WHERE ' + where.join(' AND ');

  const totalRows = await db.query('SELECT COUNT(*) AS cnt FROM zjh_user' + whereSql, params);
  const rows = await db.query(
    'SELECT id, account, nickname, avatar, instrument, minutes, role, status, created_at ' +
    'FROM zjh_user' + whereSql + ' ORDER BY minutes DESC LIMIT ? OFFSET ?',
    params.concat([pager.pageSize, pager.offset])
  );
  return { rows: rows.map(toAdminItem), total: totalRows[0].cnt };
}

/* 后台统计用：普通用户的账号数与禁用数、累计练琴分钟 */
async function statsOfUsers() {
  const rows = await db.query(
    "SELECT COUNT(*) AS total, SUM(status = 0) AS disabled, SUM(minutes) AS minutes FROM zjh_user WHERE role = 'user'"
  );
  return rows[0];
}

/* 近 7 天新增用户：折线图数据 */
async function recentRegistrations() {
  return db.query(
    "SELECT DATE_FORMAT(created_at, '%m-%d') AS label, COUNT(*) AS value FROM zjh_user " +
    "WHERE role = 'user' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) " +
    'GROUP BY label ORDER BY label ASC'
  );
}

/* ============================================================
 * 写入
 * ============================================================ */

/* 通用建号：只写传入的字段，未传的走表默认值 */
async function create(data) {
  const columns = [];
  const placeholders = [];
  const params = [];

  Object.keys(data).forEach(function (key) {
    columns.push(key);
    placeholders.push('?');
    params.push(data[key]);
  });

  const result = await db.query(
    'INSERT INTO zjh_user (' + columns.join(', ') + ') VALUES (' + placeholders.join(', ') + ')',
    params
  );
  return result.insertId;
}

/* 按字段对象更新，role 限定用于防止改到管理员账号 */
async function updateFields(id, fields, role) {
  const columns = Object.keys(fields);
  if (!columns.length) { return 0; }

  const sets = columns.map(function (key) { return key + ' = ?'; });
  const params = columns.map(function (key) { return fields[key]; });

  const sql = 'UPDATE zjh_user SET ' + sets.join(', ') + ' WHERE id = ?' +
    (role ? ' AND role = ?' : '');
  const result = await db.query(sql, params.concat(role ? [id, role] : [id]));
  return result.affectedRows;
}

/* 禁用 / 启用：返回受影响行数，0 表示用户不存在 */
async function setStatus(id, status) {
  const result = await db.query(
    'UPDATE zjh_user SET status = ? WHERE id = ? AND role = ?', [status, id, 'user']
  );
  return result.affectedRows;
}

/* 删除普通用户：返回受影响行数 */
async function remove(id) {
  const result = await db.query('DELETE FROM zjh_user WHERE id = ? AND role = ?', [id, 'user']);
  return result.affectedRows;
}

/* 记录最近登录时间 */
async function touchLogin(id) {
  await db.query('UPDATE zjh_user SET last_login_at = NOW() WHERE id = ?', [id]);
}

/* 注销账号：连带清收藏记录（令牌由控制器先行清理） */
async function removeWithFavorites(id) {
  await db.query('DELETE FROM zjh_favorite WHERE user_id = ?', [id]);
  await db.query('DELETE FROM zjh_user WHERE id = ?', [id]);
}

module.exports = {
  toAdminItem: toAdminItem,
  findByAccount: findByAccount,
  findById: findById,
  findByAccountOrNickname: findByAccountOrNickname,
  findByWechat: findByWechat,
  findBrief: findBrief,
  listAdmin: listAdmin,
  statsOfUsers: statsOfUsers,
  recentRegistrations: recentRegistrations,
  create: create,
  updateFields: updateFields,
  setStatus: setStatus,
  remove: remove,
  touchLogin: touchLogin,
  removeWithFavorites: removeWithFavorites
};
