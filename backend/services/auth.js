/* ============================================================
 * 有谱么 APP 复刻 · 账号与鉴权服务
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 功能：scrypt 加盐密码、登录令牌签发与校验、鉴权中间件
 * 说明：密码只存哈希，令牌只存随机串，日志与响应均不出现明文凭据
 * ============================================================ */

'use strict';

const crypto = require('crypto');
const db = require('../db');

/* 令牌有效期：7 天 */
const TOKEN_TTL_DAYS = 7;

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
 * 作用：登录成功后生成 64 位随机令牌并写入令牌表
 * ============================================================ */
async function issueToken(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await db.query(
    'INSERT INTO zjh_auth_token (token, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
    [token, userId, TOKEN_TTL_DAYS]
  );
  return { token: token, expiresInDays: TOKEN_TTL_DAYS };
}

/* ============================================================
 * 功能名称：按令牌取用户
 * 作用：联表校验令牌未过期、账号未被禁用
 * ============================================================ */
async function findUserByToken(token) {
  if (!token) { return null; }
  const rows = await db.query(
    'SELECT u.* FROM zjh_auth_token t ' +
    'JOIN zjh_user u ON u.id = t.user_id ' +
    'WHERE t.token = ? AND t.expires_at > NOW() AND u.status = 1 LIMIT 1',
    [token]
  );
  return rows.length ? rows[0] : null;
}

/* ============================================================
 * 功能名称：注销令牌
 * ============================================================ */
async function revokeToken(token) {
  if (!token) { return; }
  await db.query('DELETE FROM zjh_auth_token WHERE token = ?', [token]);
}

/* ============================================================
 * 功能名称：从请求头解析令牌
 * 作用：读取 Authorization: Bearer xxx
 * ============================================================ */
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

/* ============================================================
 * 功能名称：登录校验中间件
 * 作用：把 req.user 挂到请求上，未登录返回 401
 * ============================================================ */
function requireAuth(req, res, next) {
  const token = parseToken(req);
  findUserByToken(token).then(function (user) {
    if (!user) {
      res.status(401).json({ code: 4010, message: '登录已失效，请重新登录', msg: '登录已失效，请重新登录', data: null });
      return;
    }
    req.user = user;
    req.token = token;
    next();
  }).catch(next);
}

/* ============================================================
 * 功能名称：管理员校验中间件
 * 作用：在登录基础上要求 role=admin，否则返回 403
 * ============================================================ */
function requireAdmin(req, res, next) {
  requireAuth(req, res, function () {
    if (req.user.role !== 'admin') {
      res.status(403).json({ code: 4030, message: '仅管理员可访问该接口', msg: '仅管理员可访问该接口', data: null });
      return;
    }
    next();
  });
}

module.exports = {
  hashPassword: hashPassword,
  verifyPassword: verifyPassword,
  issueToken: issueToken,
  findUserByToken: findUserByToken,
  revokeToken: revokeToken,
  parseToken: parseToken,
  publicUser: publicUser,
  requireAuth: requireAuth,
  requireAdmin: requireAdmin
};
