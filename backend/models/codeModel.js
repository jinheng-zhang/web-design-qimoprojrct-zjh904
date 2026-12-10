/* ============================================================
 * 有谱么 APP 复刻 · 验证码模型（models 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：zjh_verify_code 表的读写：发送频率判断、写入、取最新可用、标记已用
 * 说明：有效期与重发间隔由业务层传入，本层只按参数组合 SQL，
 *       便于将来把 5 分钟 / 60 秒改成配置项
 * ============================================================ */

'use strict';

const db = require('../config/db');

/* 重发间隔内是否已发送过：有记录则拒绝再次发送 */
async function recentWithin(account, seconds) {
  const rows = await db.query(
    'SELECT id FROM zjh_verify_code WHERE account = ? AND created_at > DATE_SUB(NOW(), INTERVAL ? SECOND) ORDER BY id DESC LIMIT 1',
    [account, seconds]
  );
  return rows.length > 0;
}

/* 写入新验证码，有效期按分钟计算 */
async function create(account, code, scene, minutes) {
  await db.query(
    'INSERT INTO zjh_verify_code (account, code, scene, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
    [account, code, scene, minutes]
  );
}

/* 取最近一条未使用且未过期的验证码 */
async function findValid(account) {
  const rows = await db.query(
    'SELECT * FROM zjh_verify_code WHERE account = ? AND used = 0 AND expires_at > NOW() ORDER BY id DESC LIMIT 1',
    [account]
  );
  return rows.length ? rows[0] : null;
}

/* 使用后立即置为已用，防止同一个码重复登录 */
async function markUsed(id) {
  await db.query('UPDATE zjh_verify_code SET used = 1 WHERE id = ?', [id]);
}

module.exports = {
  recentWithin: recentWithin,
  create: create,
  findValid: findValid,
  markUsed: markUsed
};
