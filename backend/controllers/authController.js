/* ============================================================
 * 有谱么 APP 复刻 · 账号与资料控制器（controllers 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：注册、密码登录、验证码登录、微信一键登录、退出、我的资料与设备、注销
 * 说明：密码与令牌算法在 services/auth，SQL 在 models 层，本层只做校验与响应
 * ============================================================ */

'use strict';

const crypto = require('crypto');
const auth = require('../services/auth');
const userModel = require('../models/userModel');
const tokenModel = require('../models/tokenModel');
const codeModel = require('../models/codeModel');
const response = require('../utils/response');
const helper = require('../utils/helper');

const ok = response.ok;
const fail = response.fail;
const text = helper.text;
const toInt = helper.toInt;
const isAccount = helper.isAccount;
const maskAccount = helper.maskAccount;

/* 验证码有效期 5 分钟，60 秒内不允许重复发送 */
const CODE_TTL_MINUTES = 5;
const CODE_RESEND_SECONDS = 60;

/* ============================================================
 * 一、注册与密码登录
 * ============================================================ */
async function register(req, res, next) {
  try {
    const account = text(req.body.account, 60);
    const password = String(req.body.password || '');
    const nickname = text(req.body.nickname, 60) || '琴友' + Math.floor(Math.random() * 9000 + 1000);

    if (!/^1[3-9]\d{9}$/.test(account) && !/^[\w.-]+@[\w.-]+\.\w+$/.test(account)) {
      return fail(res, 400, 4001, '请输入正确的手机号或邮箱');
    }
    if (password.length < 8) {
      return fail(res, 400, 4002, '密码至少 8 位，建议字母与数字组合');
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return fail(res, 400, 4003, '密码需同时包含字母和数字');
    }
    if (await userModel.findByAccount(account)) {
      return fail(res, 409, 4090, '该账号已注册，请直接登录');
    }

    const userId = await userModel.create({
      account: account,
      password_hash: auth.hashPassword(password),
      nickname: nickname,
      instrument: text(req.body.instrument, 40) || '木吉他',
      role: 'user',
      status: 1
    });

    const row = await userModel.findById(userId);
    const token = await auth.issueToken(userId);

    ok(res, {
      token: token.token,
      expiresInDays: token.expiresInDays,
      user: auth.publicUser(row)
    }, '注册成功');
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const account = text(req.body.account, 60);
    const password = String(req.body.password || '');
    if (!account || !password) { return fail(res, 400, 4004, '请输入账号和密码'); }

    const row = await userModel.findByAccount(account);
    if (!row) { return fail(res, 401, 4011, '账号或密码错误'); }
    if (row.status !== 1) { return fail(res, 403, 4031, '账号已被禁用，请联系管理员'); }
    if (!auth.verifyPassword(password, row.password_hash)) {
      return fail(res, 401, 4011, '账号或密码错误');
    }

    const token = await auth.issueToken(row.id);
    ok(res, {
      token: token.token,
      expiresInDays: token.expiresInDays,
      user: auth.publicUser(row)
    }, '登录成功');
  } catch (err) { next(err); }
}

/* 当前登录人信息：无需查库，中间件已把最新行挂在 req.user */
function me(req, res) {
  ok(res, auth.publicUser(req.user));
}

async function logout(req, res, next) {
  try {
    await auth.revokeToken(req.token);
    ok(res, null, '已退出登录');
  } catch (err) { next(err); }
}

/* ============================================================
 * 二、验证码登录 / 微信一键登录（课程演示版）
 * 说明：课程环境没有短信与微信开放平台网关，
 *       验证码由服务端生成后直接随响应返回；微信授权用固定 openid 模拟
 * ============================================================ */

/* 账号是否已注册：登录页据此决定走注册还是走登录 */
async function exists(req, res, next) {
  try {
    const account = text(req.body.account, 60);
    if (!isAccount(account)) { return fail(res, 400, 4001, '请输入正确的手机号或邮箱'); }

    const row = await userModel.findBrief(account);
    ok(res, {
      account: account,
      masked: maskAccount(account),
      exists: !!row,
      nickname: row ? row.nickname : '',
      avatar: row ? row.avatar : ''
    }, row ? '账号已存在' : '账号不存在');
  } catch (err) { next(err); }
}

/* 发送验证码：演示环境不接短信网关，验证码直接返回给前端展示 */
async function sendCode(req, res, next) {
  try {
    const account = text(req.body.account, 60);
    const scene = text(req.body.scene, 20) === 'register' ? 'register' : 'login';
    if (!isAccount(account)) { return fail(res, 400, 4001, '请输入正确的手机号或邮箱'); }

    if (await codeModel.recentWithin(account, CODE_RESEND_SECONDS)) {
      return fail(res, 429, 4290, '验证码已发送，请 ' + CODE_RESEND_SECONDS + ' 秒后再试');
    }

    const code = String(crypto.randomInt(100000, 1000000));
    await codeModel.create(account, code, scene, CODE_TTL_MINUTES);

    ok(res, {
      account: account,
      masked: maskAccount(account),
      scene: scene,
      expiresIn: CODE_TTL_MINUTES * 60,
      resendAfter: CODE_RESEND_SECONDS,
      code: code,
      mock: true
    }, '验证码已发送（演示环境直接返回，正式环境对接短信网关）');
  } catch (err) { next(err); }
}

/* 验证码校验：已注册直接登录，未注册按截图逻辑生成新账号 */
async function loginByCode(req, res, next) {
  try {
    const account = text(req.body.account, 60);
    const code = text(req.body.code, 10);
    if (!isAccount(account)) { return fail(res, 400, 4001, '请输入正确的手机号或邮箱'); }
    if (!/^\d{6}$/.test(code)) { return fail(res, 400, 4007, '请输入 6 位数字验证码'); }

    const record = await codeModel.findValid(account);
    if (!record) { return fail(res, 400, 4005, '验证码已过期，请重新获取'); }
    if (String(record.code) !== code) { return fail(res, 400, 4006, '验证码不正确'); }

    await codeModel.markUsed(record.id);

    let row = await userModel.findByAccount(account);
    let created = false;

    if (!row) {
      const userId = await userModel.create({
        account: account,
        password_hash: '',
        nickname: '琴友' + account.slice(-4),
        instrument: '木吉他',
        location: '地球',
        gender: '保密',
        role: 'user',
        status: 1
      });
      row = await userModel.findById(userId);
      created = true;
    }

    if (row.status !== 1) { return fail(res, 403, 4031, '账号已被禁用，请联系管理员'); }

    const token = await auth.issueToken(row.id);
    await userModel.touchLogin(row.id);

    ok(res, {
      token: token.token,
      expiresInDays: token.expiresInDays,
      user: auth.publicUser(row),
      created: created
    }, created ? '账号创建成功' : '登录成功');
  } catch (err) { next(err); }
}

/* 微信一键登录：模拟授权，固定 openid 复用同一账号 */
async function loginByWechat(req, res, next) {
  try {
    const openid = text(req.body.openid, 80) || 'wx_demo_904';
    const nickname = text(req.body.nickname, 60) || '恒星';

    let row = await userModel.findByWechat(openid);

    if (!row) {
      const userId = await userModel.create({
        account: 'wx_' + crypto.randomBytes(4).toString('hex'),
        password_hash: '',
        nickname: nickname,
        avatar: 'assets/images/avatar-6.svg',
        instrument: '木吉他',
        location: '地球',
        gender: '男',
        wechat_openid: openid,
        role: 'user',
        status: 1
      });
      row = await userModel.findById(userId);
    }

    if (row.status !== 1) { return fail(res, 403, 4031, '账号已被禁用，请联系管理员'); }

    const token = await auth.issueToken(row.id);
    await userModel.touchLogin(row.id);

    ok(res, {
      token: token.token,
      expiresInDays: token.expiresInDays,
      user: auth.publicUser(row),
      mock: true
    }, '微信登录成功（课程环境为模拟授权）');
  } catch (err) { next(err); }
}

/* ============================================================
 * 三、我的资料（需登录）
 * ============================================================ */
async function getProfile(req, res, next) {
  try {
    const devices = await tokenModel.countActive(req.user.id);
    ok(res, Object.assign(auth.publicUser(req.user), { deviceCount: devices }));
  } catch (err) { next(err); }
}

async function updateProfile(req, res, next) {
  try {
    const body = req.body || {};
    const nickname = body.nickname === undefined ? req.user.nickname : text(body.nickname, 60);
    if (!/^[\u4e00-\u9fa5A-Za-z0-9_]{2,12}$/.test(nickname)) {
      return fail(res, 400, 4001, '昵称支持中英文、数字与下划线，2–12 位');
    }

    const location = body.location === undefined ? req.user.location : (text(body.location, 60) || '地球');
    const gender = body.gender === undefined ? req.user.gender : text(body.gender, 10);
    if (['男', '女', '保密'].indexOf(gender) === -1) {
      return fail(res, 400, 4008, '性别只能是 男 / 女 / 保密');
    }

    const bio = body.bio === undefined ? req.user.bio : text(body.bio, 200);
    const avatar = body.avatar === undefined ? req.user.avatar : (text(body.avatar, 200) || req.user.avatar);
    const instrument = body.instrument === undefined
      ? req.user.instrument
      : (text(body.instrument, 40) || req.user.instrument);

    await userModel.updateFields(req.user.id, {
      nickname: nickname,
      location: location,
      gender: gender,
      bio: bio,
      avatar: avatar,
      instrument: instrument
    });

    const row = await userModel.findById(req.user.id);
    ok(res, auth.publicUser(row), '资料已保存');
  } catch (err) { next(err); }
}

/* 当前登录设备：按令牌签发时间倒序，标记本次登录 */
async function devices(req, res, next) {
  try {
    const rows = await tokenModel.listActive(req.user.id);
    ok(res, {
      count: rows.length,
      list: rows.map(function (row, index) {
        const isCurrent = row.token === req.token;
        return {
          id: row.token.slice(0, 8),
          name: isCurrent ? '当前设备 · 网页端' : '设备 ' + (index + 1) + ' · 移动端',
          current: isCurrent,
          createdAt: row.created_at,
          expiresAt: row.expires_at
        };
      })
    });
  } catch (err) { next(err); }
}

/* 注销账号：管理员账号受保护，普通账号连同令牌与收藏一并删除 */
async function removeMe(req, res, next) {
  try {
    if (req.user.role === 'admin') {
      return fail(res, 403, 4032, '管理员账号不可自助删除，请在后台调整');
    }
    await tokenModel.removeByUser(req.user.id);
    await userModel.removeWithFavorites(req.user.id);
    ok(res, null, '账号已删除');
  } catch (err) { next(err); }
}

module.exports = {
  register: register,
  login: login,
  me: me,
  logout: logout,
  exists: exists,
  sendCode: sendCode,
  loginByCode: loginByCode,
  loginByWechat: loginByWechat,
  getProfile: getProfile,
  updateProfile: updateProfile,
  devices: devices,
  removeMe: removeMe
};
