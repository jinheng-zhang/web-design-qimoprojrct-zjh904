/* ============================================================
 * 有谱么 APP 复刻 · 账号安全服务（services 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：scrypt 加盐密码哈希与校验、令牌签发/校验/吊销、对外用户结构
 * 说明：本层只做「安全算法 + 令牌字符串」，令牌读写交给 models/tokenModel，
 *       请求拦截交给 middleware/auth，三者职责分离，便于单独测试
 * ============================================================ */

'use strict';

const crypto = require('crypto');
const tokenModel = require('../models/tokenModel');

/* ============================================================
 * 功能名称：生成密码哈希
 * 作用：把明文密码转成 scrypt$盐$摘要 的形式入库
 * 关键实现思路：每个账号独立随机盐，摘要 32 字节，
 *              即使两个用户密码相同，哈希结果也不相同
 * ============================================================ */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return 'scrypt$' + salt + '$' + hash;
}

/* ============================================================
 * 功能名称：校验密码
 * 作用：用存储的盐重新计算摘要，与库中摘要做定时安全比较
 * 关键实现思路：timingSafeEqual 避免根据比较耗时猜密码
 * ============================================================ */
function verifyPassword(password, stored) {
  if (!stored) { return false; }
  const parts = String(stored).split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') { return false; }

  const actual = crypto.scryptSync(String(password), parts[1], 32).toString('hex');
  const a = Buffer.from(actual, 'hex');
  const b = Buffer.from(parts[2], 'hex');
  if (a.length !== b.length) { return false; }
  return crypto.timingSafeEqual(a, b);
}

/* ============================================================
 * 功能名称：签发令牌
 * 作用：生成 64 位随机令牌（32 字节十六进制）并交给模型入库
 * ============================================================ */
async function issueToken(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  return tokenModel.create(token, userId);
}

/* 按令牌取用户（联表校验未过期、账号未禁用） */
function findUserByToken(token) {
  return tokenModel.findUser(token);
}

/* 吊销单个令牌 */
function revokeToken(token) {
  return tokenModel.remove(token);
}

/* 从请求头解析令牌：Authorization: Bearer xxx */
function parseToken(req) {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : '';
}

/* ============================================================
 * 功能名称：对外输出的用户信息
 * 作用：剔除 password_hash 等敏感字段
 * 关键实现思路：手机 / 邮箱是否绑定由账号格式推断，
 *              微信是否绑定看 wechat_openid 是否为空
 * ============================================================ */
function publicUser(row) {
  if (!row) { return null; }
  const account = row.account || '';
  const isPhone = /^1[3-9]\d{9}$/.test(account);
  const isEmail = /^[\w.-]+@[\w.-]+\.\w+$/.test(account);

  return {
    id: row.id,
    account: account,
    nickname: row.nickname,
    avatar: row.avatar,
    instrument: row.instrument,
    minutes: row.minutes,
    location: row.location || '地球',
    gender: row.gender || '保密',
    bio: row.bio || '',
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at || null,
    bindings: {
      wechat: !!(row.wechat_openid && String(row.wechat_openid).length),
      phone: isPhone,
      email: isEmail
    },
    isWechatUser: /^wx_/.test(account)
  };
}

module.exports = {
  ttlDays: tokenModel.TTL_DAYS,
  hashPassword: hashPassword,
  verifyPassword: verifyPassword,
  issueToken: issueToken,
  findUserByToken: findUserByToken,
  revokeToken: revokeToken,
  parseToken: parseToken,
  publicUser: publicUser
};
