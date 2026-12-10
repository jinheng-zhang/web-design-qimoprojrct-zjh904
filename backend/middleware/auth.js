/* ============================================================
 * 有谱么 APP 复刻 · 鉴权中间件（middleware 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：requireAuth 登录校验、requireAdmin 管理员校验
 * 说明：从原 services/auth 中抽出的「请求拦截」职责，路由不再关心令牌细节
 * ============================================================ */

'use strict';

const auth = require('../services/auth');

/* ============================================================
 * 功能名称：登录校验
 * 作用：把 req.user 与 req.token 挂到请求上，未登录返回 401
 * ============================================================ */
function requireAuth(req, res, next) {
  const token = auth.parseToken(req);

  auth.findUserByToken(token).then(function (user) {
    if (!user) {
      res.status(401).json({
        code: 4010, message: '登录已失效，请重新登录',
        msg: '登录已失效，请重新登录', data: null
      });
      return;
    }
    req.user = user;
    req.token = token;
    next();
  }).catch(next);
}

/* ============================================================
 * 功能名称：管理员校验
 * 作用：在登录基础上要求 role=admin，否则返回 403
 * ============================================================ */
function requireAdmin(req, res, next) {
  requireAuth(req, res, function () {
    if (req.user.role !== 'admin') {
      res.status(403).json({
        code: 4030, message: '仅管理员可访问该接口',
        msg: '仅管理员可访问该接口', data: null
      });
      return;
    }
    next();
  });
}

module.exports = { requireAuth: requireAuth, requireAdmin: requireAdmin };
