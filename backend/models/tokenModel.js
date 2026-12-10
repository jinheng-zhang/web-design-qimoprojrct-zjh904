/* ============================================================
 * 有谱么 APP 复刻 · 令牌模型（models 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：zjh_auth_token 表的读写：签发、校验、吊销、设备列表与计数
 * 说明：令牌只存随机串，不存明文密码；过期令牌按 expires_at 判断，不做逻辑删除
 * ============================================================ */

'use strict';

const db = require('../config/db');

/* 有效期 7 天 */
const TTL_DAYS = 7;

/* 签发：写入令牌表，返回令牌与有效期天数 */
async function create(token, userId) {
  await db.query(
    'INSERT INTO zjh_auth_token (token, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
    [token, userId, TTL_DAYS]
  );
  return { token: token, expiresInDays: TTL_DAYS };
}

/* 校验：联表取用户，要求令牌未过期且账号未被禁用 */
async function findUser(token) {
  if (!token) { return null; }
  const rows = await db.query(
    'SELECT u.* FROM zjh_auth_token t ' +
    'JOIN zjh_user u ON u.id = t.user_id ' +
    'WHERE t.token = ? AND t.expires_at > NOW() AND u.status = 1 LIMIT 1',
    [token]
  );
  return rows.length ? rows[0] : null;
}

/* 吊销单个令牌（退出登录） */
async function remove(token) {
  if (!token) { return; }
  await db.query('DELETE FROM zjh_auth_token WHERE token = ?', [token]);
}

/* 清空某账号的全部令牌（禁用账号、删除账号时调用） */
async function removeByUser(userId) {
  await db.query('DELETE FROM zjh_auth_token WHERE user_id = ?', [userId]);
}

/* 当前有效设备列表：按签发时间倒序 */
async function listActive(userId) {
  return db.query(
    'SELECT token, created_at, expires_at FROM zjh_auth_token WHERE user_id = ? AND expires_at > NOW() ORDER BY created_at DESC',
    [userId]
  );
}

/* 有效设备数：资料页展示「当前登录 N 台设备」 */
async function countActive(userId) {
  const rows = await db.query(
    'SELECT COUNT(*) AS n FROM zjh_auth_token WHERE user_id = ? AND expires_at > NOW()',
    [userId]
  );
  return Number(rows[0].n || 0);
}

module.exports = {
  TTL_DAYS: TTL_DAYS,
  create: create,
  findUser: findUser,
  remove: remove,
  removeByUser: removeByUser,
  listActive: listActive,
  countActive: countActive
};
