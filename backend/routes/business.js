/* ============================================================
 * 有谱么 APP 复刻 · 业务接口路由（前台 + 后台）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：曲谱列表/详情、注册登录、后台统计、曲谱增删改查、
 *       用户/动态/谱豆三个实体的增删改查与搜索分页、结构数据块查询
 * 说明：统一响应 { code, msg, data }；管理接口均需管理员令牌
 * ============================================================ */

'use strict';

const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const auth = require('../services/auth');

const router = express.Router();

/* ============================================================
 * 通用工具
 * ============================================================ */
/* 统一响应：{ code, message, data }
 * 说明：三级项目指导书表 2 约定 message 字段；同时保留 msg 兼容既有前端 */
function ok(res, data, message) {
  const msg = message || 'ok';
  res.json({ code: 0, message: msg, msg: msg, data: data === undefined ? null : data });
}

function fail(res, status, code, message) {
  res.status(status).json({ code: code, message: message, msg: message, data: null });
}

function text(value, max) {
  return String(value === undefined || value === null ? '' : value).trim().slice(0, max || 200);
}

function toInt(value, fallback) {
  const num = parseInt(value, 10);
  return Number.isFinite(num) ? num : fallback;
}

/* 统一分页参数：页码从 1 开始，单页最多 50 条 */
function pagination(req, defaultSize) {
  const page = Math.max(1, toInt(req.query.page, 1));
  const pageSize = Math.min(50, Math.max(1, toInt(req.query.pageSize, defaultSize || 10)));
  return { page: page, pageSize: pageSize, offset: (page - 1) * pageSize };
}

/* 读取内容块：库中不存在时返回 null，由调用方决定是否回退静态 JSON */
async function readBlock(key) {
  const rows = await db.query('SELECT payload FROM zjh_content_block WHERE block_key = ? LIMIT 1', [key]);
  if (!rows.length) { return null; }
  const payload = rows[0].payload;
  return typeof payload === 'string' ? JSON.parse(payload) : payload;
}

/* 把曲谱行还原成页面使用的完整对象 */
function songFromRow(row) {
  let payload = {};
  try {
    payload = typeof row.payload === 'string' ? JSON.parse(row.payload) : (row.payload || {});
  } catch (err) { payload = {}; }
  return Object.assign({}, payload, {
    id: row.id,
    name: row.name,
    artist: row.artist,
    album: row.album,
    types: row.types ? row.types.split(' / ') : (payload.types || []),
    key: row.key_name,
    tempo: row.tempo,
    views: row.views,
    favors: row.favors,
    difficulty: row.difficulty,
    cover: row.cover,
    uploader: row.uploader,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });
}

/* 构造新增曲谱的默认段落，保证详情页可直接渲染 */
function defaultPayload(input) {
  return {
    versions: ['和弦谱'],
    scoreVersions: [],
    sections: [
      {
        name: '主歌',
        lines: [{ segments: [['C', ''], ['G', ''], ['Am', ''], ['F', '']] }]
      },
      {
        name: '副歌',
        lines: [{ segments: [['F', ''], ['G', ''], ['C', ''], ['C', '']] }]
      }
    ],
    album: input.album,
    cover: input.cover
  };
}

/* 曲谱字段校验：返回错误信息或空字符串 */
function validateSong(input) {
  if (!text(input.name)) { return '曲名不能为空'; }
  const tempo = toInt(input.tempo, 80);
  if (tempo < 40 || tempo > 220) { return '拍速需在 40–220 BPM 之间'; }
  if (input.status !== undefined && [0, 1, '0', '1'].indexOf(input.status) === -1) {
    return '状态只能是 0（下架）或 1（上架）';
  }
  return '';
}

/* 组装曲谱写库字段 */
function songFields(input, base) {
  const types = Array.isArray(input.types)
    ? input.types
    : String(input.types || '').split(/[\/,，]/);
  const cleanTypes = types.map(function (t) { return text(t, 20); }).filter(Boolean);
  const payload = Object.assign({}, base || {}, {
    name: text(input.name, 120),
    artist: text(input.artist, 80),
    album: text(input.album, 120),
    types: cleanTypes,
    key: text(input.key, 10) || 'C',
    tempo: toInt(input.tempo, 80),
    views: Math.max(0, toInt(input.views, 0)),
    favors: Math.max(0, toInt(input.favors, 0)),
    difficulty: Math.min(3, Math.max(1, toInt(input.difficulty, 1))),
    cover: text(input.cover, 200) || 'assets/images/cover-1.svg',
    uploader: text(input.uploader, 80) || '后台运营'
  });
  return {
    payload: payload,
    columns: [
      payload.name, payload.artist, payload.album, cleanTypes.join(' / '),
      payload.key, payload.tempo, payload.views, payload.favors,
      payload.difficulty, payload.cover, payload.uploader
    ]
  };
}

/* ============================================================
 * 一、结构数据块（与 data/*.json 结构一致）
 * ============================================================ */

router.get('/categories', async function (req, res, next) {
  try { ok(res, await readBlock('categories')); } catch (err) { next(err); }
});

router.get('/artists', async function (req, res, next) {
  try { ok(res, await readBlock('artists')); } catch (err) { next(err); }
});

router.get('/banners', async function (req, res, next) {
  try { ok(res, await readBlock('banners')); } catch (err) { next(err); }
});

router.get('/ranking', async function (req, res, next) {
  try { ok(res, await readBlock('ranking')); } catch (err) { next(err); }
});

router.get('/user/profile', async function (req, res, next) {
  try { ok(res, await readBlock('user')); } catch (err) { next(err); }
});

router.get('/practice', async function (req, res, next) {
  try { ok(res, await readBlock('practice')); } catch (err) { next(err); }
});

/* ============================================================
 * 二、社区动态（前台）
 * 说明：payload 保留原始评论数组，前台可继续渲染楼层
 * ============================================================ */
function postFromRow(row) {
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

router.get('/posts', async function (req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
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
    ok(res, { posts: rows.map(postFromRow) });
  } catch (err) { next(err); }
});

router.get('/posts/:id', async function (req, res, next) {
  try {
    const rows = await db.query('SELECT * FROM zjh_post WHERE id = ? LIMIT 1', [toInt(req.params.id, 0)]);
    if (!rows.length) { return fail(res, 404, 4044, '动态不存在'); }
    ok(res, postFromRow(rows[0]));
  } catch (err) { next(err); }
});

/* ============================================================
 * 二、曲谱（前台）
 * ============================================================ */

/* 列表：支持关键词、类型、分页；默认只返回上架曲谱 */
router.get('/songs', async function (req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const type = text(req.query.type, 20);
    const pager = pagination(req, 100);
    const where = ['status = 1'];
    const params = [];

    if (keyword) {
      where.push('(name LIKE ? OR artist LIKE ?)');
      params.push('%' + keyword + '%', '%' + keyword + '%');
    }
    if (type) {
      where.push('types LIKE ?');
      params.push('%' + type + '%');
    }

    const whereSql = ' WHERE ' + where.join(' AND ');
    const totalRows = await db.query('SELECT COUNT(*) AS cnt FROM zjh_song' + whereSql, params);
    const rows = await db.query(
      'SELECT * FROM zjh_song' + whereSql + ' ORDER BY id ASC LIMIT ? OFFSET ?',
      params.concat([pager.pageSize, pager.offset])
    );
    const meta = await readBlock('songs_meta');

    ok(res, {
      hotSearch: (meta && meta.hotSearch) || [],
      songs: rows.map(songFromRow),
      total: totalRows[0].cnt,
      page: pager.page,
      pageSize: pager.pageSize
    });
  } catch (err) { next(err); }
});

/* 详情 */
router.get('/songs/:id', async function (req, res, next) {
  try {
    const rows = await db.query('SELECT * FROM zjh_song WHERE id = ? LIMIT 1', [toInt(req.params.id, 0)]);
    if (!rows.length) { return fail(res, 404, 4041, '曲谱不存在'); }
    ok(res, songFromRow(rows[0]));
  } catch (err) { next(err); }
});

/* ============================================================
 * 搜索：GET /api/search?kw=晴天&page=1&pageSize=10
 * 说明：指导书要求「列表、详情、搜索」三件套，此处提供独立搜索接口，
 *       按曲名 / 歌手 / 上传者 / 谱型模糊匹配，返回 total 与命中列表
 * ============================================================ */
router.get('/search', async function (req, res, next) {
  try {
    const keyword = text(req.query.kw || req.query.keyword || '', 40);
    if (!keyword) { return fail(res, 400, 4001, '请输入搜索关键词'); }

    const pager = pagination(req, 20);
    const like = '%' + keyword + '%';
    const whereSql = ' WHERE status = 1 AND (name LIKE ? OR artist LIKE ? OR uploader LIKE ? OR types LIKE ?)';
    const params = [like, like, like, like];

    const totalRows = await db.query('SELECT COUNT(*) AS cnt FROM zjh_song' + whereSql, params);
    const rows = await db.query(
      'SELECT * FROM zjh_song' + whereSql +
      ' ORDER BY (name LIKE ?) DESC, views DESC LIMIT ? OFFSET ?',
      params.concat([keyword + '%', pager.pageSize, pager.offset])
    );

    ok(res, {
      keyword: keyword,
      songs: rows.map(songFromRow),
      total: totalRows[0].cnt,
      page: pager.page,
      pageSize: pager.pageSize
    });
  } catch (err) { next(err); }
});

/* ============================================================
 * 三、注册 / 登录
 * ============================================================ */

router.post('/auth/register', async function (req, res, next) {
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

    const exists = await db.query('SELECT id FROM zjh_user WHERE account = ? LIMIT 1', [account]);
    if (exists.length) { return fail(res, 409, 4090, '该账号已注册，请直接登录'); }

    const result = await db.query(
      'INSERT INTO zjh_user (account, password_hash, nickname, instrument, role, status) VALUES (?, ?, ?, ?, ?, 1)',
      [account, auth.hashPassword(password), nickname, text(req.body.instrument, 40) || '木吉他', 'user']
    );
    const rows = await db.query('SELECT * FROM zjh_user WHERE id = ?', [result.insertId]);
    const token = await auth.issueToken(result.insertId);

    ok(res, {
      token: token.token,
      expiresInDays: token.expiresInDays,
      user: auth.publicUser(rows[0])
    }, '注册成功');
  } catch (err) { next(err); }
});

router.post('/auth/login', async function (req, res, next) {
  try {
    const account = text(req.body.account, 60);
    const password = String(req.body.password || '');
    if (!account || !password) { return fail(res, 400, 4004, '请输入账号和密码'); }

    const rows = await db.query('SELECT * FROM zjh_user WHERE account = ? LIMIT 1', [account]);
    if (!rows.length) { return fail(res, 401, 4011, '账号或密码错误'); }
    if (rows[0].status !== 1) { return fail(res, 403, 4031, '账号已被禁用，请联系管理员'); }
    if (!auth.verifyPassword(password, rows[0].password_hash)) {
      return fail(res, 401, 4011, '账号或密码错误');
    }

    const token = await auth.issueToken(rows[0].id);
    ok(res, {
      token: token.token,
      expiresInDays: token.expiresInDays,
      user: auth.publicUser(rows[0])
    }, '登录成功');
  } catch (err) { next(err); }
});

router.get('/auth/me', auth.requireAuth, function (req, res) {
  ok(res, auth.publicUser(req.user));
});

router.post('/auth/logout', auth.requireAuth, async function (req, res, next) {
  try {
    await auth.revokeToken(req.token);
    ok(res, null, '已退出登录');
  } catch (err) { next(err); }
});

/* ============================================================
 * 三之二、验证码登录 / 微信一键登录（本地演示版）
 * 说明：课程环境没有短信与微信开放平台网关，
 *       验证码由服务端生成后直接随响应返回（仅演示用），
 *       微信授权用固定 openid 模拟，两次登录可复用同一账号
 * ============================================================ */
const CODE_TTL_MINUTES = 5;      /* 验证码有效期 5 分钟 */
const CODE_RESEND_SECONDS = 60;  /* 60 秒内不允许重复发送 */

function isAccount(value) {
  return /^1[3-9]\d{9}$/.test(value) || /^[\w.-]+@[\w.-]+\.\w+$/.test(value);
}

/* 手机号 / 邮箱脱敏：158****9056、ab***@qq.com */
function maskAccount(account) {
  if (/^1[3-9]\d{9}$/.test(account)) { return account.slice(0, 3) + '****' + account.slice(-4); }
  const at = account.indexOf('@');
  if (at > 0) { return account.slice(0, Math.min(2, at)) + '***' + account.slice(at); }
  return account;
}

/* 统计当前用户未过期的登录设备数 */
async function deviceCount(userId) {
  const rows = await db.query(
    'SELECT COUNT(*) AS n FROM zjh_auth_token WHERE user_id = ? AND expires_at > NOW()',
    [userId]
  );
  return Number(rows[0].n || 0);
}

/* 账号是否已注册（登录页判断走登录还是走注册） */
router.post('/auth/exists', async function (req, res, next) {
  try {
    const account = text(req.body.account, 60);
    if (!isAccount(account)) { return fail(res, 400, 4001, '请输入正确的手机号或邮箱'); }
    const rows = await db.query(
      'SELECT id, nickname, avatar FROM zjh_user WHERE account = ? LIMIT 1',
      [account]
    );
    ok(res, {
      account: account,
      masked: maskAccount(account),
      exists: rows.length > 0,
      nickname: rows.length ? rows[0].nickname : '',
      avatar: rows.length ? rows[0].avatar : ''
    }, rows.length ? '账号已存在' : '账号不存在');
  } catch (err) { next(err); }
});

/* 发送验证码：演示环境不接短信网关，验证码直接返回给前端展示 */
router.post('/auth/send-code', async function (req, res, next) {
  try {
    const account = text(req.body.account, 60);
    const scene = text(req.body.scene, 20) === 'register' ? 'register' : 'login';
    if (!isAccount(account)) { return fail(res, 400, 4001, '请输入正确的手机号或邮箱'); }

    const recent = await db.query(
      'SELECT id FROM zjh_verify_code WHERE account = ? AND created_at > DATE_SUB(NOW(), INTERVAL ? SECOND) ORDER BY id DESC LIMIT 1',
      [account, CODE_RESEND_SECONDS]
    );
    if (recent.length) {
      return fail(res, 429, 4290, '验证码已发送，请 ' + CODE_RESEND_SECONDS + ' 秒后再试');
    }

    const code = String(crypto.randomInt(100000, 1000000));
    await db.query(
      'INSERT INTO zjh_verify_code (account, code, scene, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
      [account, code, scene, CODE_TTL_MINUTES]
    );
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
});

/* 验证码校验：已注册直接登录，未注册按截图逻辑生成新账号 */
router.post('/auth/login-code', async function (req, res, next) {
  try {
    const account = text(req.body.account, 60);
    const code = text(req.body.code, 10);
    if (!isAccount(account)) { return fail(res, 400, 4001, '请输入正确的手机号或邮箱'); }
    if (!/^\d{6}$/.test(code)) { return fail(res, 400, 4007, '请输入 6 位数字验证码'); }

    const codes = await db.query(
      'SELECT * FROM zjh_verify_code WHERE account = ? AND used = 0 AND expires_at > NOW() ORDER BY id DESC LIMIT 1',
      [account]
    );
    if (!codes.length) { return fail(res, 400, 4005, '验证码已过期，请重新获取'); }
    if (String(codes[0].code) !== code) { return fail(res, 400, 4006, '验证码不正确'); }

    await db.query('UPDATE zjh_verify_code SET used = 1 WHERE id = ?', [codes[0].id]);

    let rows = await db.query('SELECT * FROM zjh_user WHERE account = ? LIMIT 1', [account]);
    let created = false;

    if (!rows.length) {
      const result = await db.query(
        'INSERT INTO zjh_user (account, password_hash, nickname, instrument, location, gender, role, status) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
        [account, '', '琴友' + account.slice(-4), '木吉他', '地球', '保密', 'user']
      );
      rows = await db.query('SELECT * FROM zjh_user WHERE id = ?', [result.insertId]);
      created = true;
    }

    if (rows[0].status !== 1) { return fail(res, 403, 4031, '账号已被禁用，请联系管理员'); }

    const token = await auth.issueToken(rows[0].id);
    await db.query('UPDATE zjh_user SET last_login_at = NOW() WHERE id = ?', [rows[0].id]);

    ok(res, {
      token: token.token,
      expiresInDays: token.expiresInDays,
      user: auth.publicUser(rows[0]),
      created: created
    }, created ? '账号创建成功' : '登录成功');
  } catch (err) { next(err); }
});

/* 微信一键登录：模拟授权，固定 openid 复用同一账号 */
router.post('/auth/wechat', async function (req, res, next) {
  try {
    const openid = text(req.body.openid, 80) || 'wx_demo_904';
    const nickname = text(req.body.nickname, 60) || '恒星';

    let rows = await db.query('SELECT * FROM zjh_user WHERE wechat_openid = ? LIMIT 1', [openid]);

    if (!rows.length) {
      const account = 'wx_' + crypto.randomBytes(4).toString('hex');
      const result = await db.query(
        'INSERT INTO zjh_user (account, password_hash, nickname, avatar, instrument, location, gender, wechat_openid, role, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)',
        [account, '', nickname, 'assets/images/avatar-6.svg', '木吉他', '地球', '男', openid, 'user']
      );
      rows = await db.query('SELECT * FROM zjh_user WHERE id = ?', [result.insertId]);
    }

    if (rows[0].status !== 1) { return fail(res, 403, 4031, '账号已被禁用，请联系管理员'); }

    const token = await auth.issueToken(rows[0].id);
    await db.query('UPDATE zjh_user SET last_login_at = NOW() WHERE id = ?', [rows[0].id]);

    ok(res, {
      token: token.token,
      expiresInDays: token.expiresInDays,
      user: auth.publicUser(rows[0]),
      mock: true
    }, '微信登录成功（课程环境为模拟授权）');
  } catch (err) { next(err); }
});

/* ============================================================
 * 三之三、我的资料（需登录）
 * 说明：个人资料页读写当前账号的昵称、头像、所在地、性别、简介，
 *       并返回登录设备数与绑定状态
 * ============================================================ */
router.get('/me/profile', auth.requireAuth, async function (req, res, next) {
  try {
    const devices = await deviceCount(req.user.id);
    ok(res, Object.assign(auth.publicUser(req.user), { deviceCount: devices }));
  } catch (err) { next(err); }
});

router.put('/me/profile', auth.requireAuth, async function (req, res, next) {
  try {
    const body = req.body || {};
    const nickname = body.nickname === undefined ? req.user.nickname : text(body.nickname, 60);
    if (!/^[\u4e00-\u9fa5A-Za-z0-9_]{2,12}$/.test(nickname)) {
      return fail(res, 400, 4001, '昵称支持中英文、数字与下划线，2–12 位');
    }
    const location = body.location === undefined ? req.user.location : (text(body.location, 60) || '地球');
    const genderRaw = body.gender === undefined ? req.user.gender : text(body.gender, 10);
    if (['男', '女', '保密'].indexOf(genderRaw) === -1) {
      return fail(res, 400, 4008, '性别只能是 男 / 女 / 保密');
    }
    const bio = body.bio === undefined ? req.user.bio : text(body.bio, 200);
    const avatar = body.avatar === undefined ? req.user.avatar : (text(body.avatar, 200) || req.user.avatar);
    const instrument = body.instrument === undefined ? req.user.instrument : (text(body.instrument, 40) || req.user.instrument);

    await db.query(
      'UPDATE zjh_user SET nickname = ?, location = ?, gender = ?, bio = ?, avatar = ?, instrument = ? WHERE id = ?',
      [nickname, location, genderRaw, bio, avatar, instrument, req.user.id]
    );
    const rows = await db.query('SELECT * FROM zjh_user WHERE id = ? LIMIT 1', [req.user.id]);
    ok(res, auth.publicUser(rows[0]), '资料已保存');
  } catch (err) { next(err); }
});

/* 当前登录设备：按令牌签发时间倒序，标记本次登录 */
router.get('/me/devices', auth.requireAuth, async function (req, res, next) {
  try {
    const rows = await db.query(
      'SELECT token, created_at, expires_at FROM zjh_auth_token WHERE user_id = ? AND expires_at > NOW() ORDER BY created_at DESC',
      [req.user.id]
    );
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
});

/* 注销账号：管理员账号受保护，普通账号连同令牌与收藏一并删除 */
router.delete('/me', auth.requireAuth, async function (req, res, next) {
  try {
    if (req.user.role === 'admin') {
      return fail(res, 403, 4032, '管理员账号不可自助删除，请在后台调整');
    }
    await db.query('DELETE FROM zjh_auth_token WHERE user_id = ?', [req.user.id]);
    await db.query('DELETE FROM zjh_favorite WHERE user_id = ?', [req.user.id]);
    await db.query('DELETE FROM zjh_user WHERE id = ?', [req.user.id]);
    ok(res, null, '账号已删除');
  } catch (err) { next(err); }
});

/* ============================================================
 * 四、后台统计
 * ============================================================ */

router.get('/admin/stats', auth.requireAdmin, async function (req, res, next) {
  try {
    const songRows = await db.query('SELECT COUNT(*) AS total, SUM(status = 0) AS offline FROM zjh_song');
    const userRows = await db.query("SELECT COUNT(*) AS total, SUM(status = 0) AS disabled, SUM(minutes) AS minutes FROM zjh_user WHERE role = 'user'");
    const postRows = await db.query('SELECT COUNT(*) AS total, SUM(status = 0) AS hidden FROM zjh_post');
    const favRows = await db.query('SELECT COUNT(*) AS total FROM zjh_favorite');

    const topSongs = await db.query(
      'SELECT name, views FROM zjh_song WHERE status = 1 ORDER BY views DESC LIMIT 6'
    );

    const typeRows = await db.query("SELECT types FROM zjh_song WHERE status = 1");
    /* 一首曲谱可能同时属于多个类型，按 / 拆分后逐类计数 */
    const typeMap = {};
    typeRows.forEach(function (row) {
      String(row.types || '').split(' / ').forEach(function (t) {
        const label = t.trim();
        if (label) { typeMap[label] = (typeMap[label] || 0) + 1; }
      });
    });
    const typeDist = Object.keys(typeMap).map(function (label) {
      return { label: label, value: typeMap[label] };
    }).sort(function (a, b) { return b.value - a.value; });

    const trendRows = await db.query(
      "SELECT DATE_FORMAT(created_at, '%m-%d') AS label, COUNT(*) AS value FROM zjh_user " +
      "WHERE role = 'user' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) " +
      'GROUP BY label ORDER BY label ASC'
    );
    /* 补齐没有注册记录的日期，折线图才不会跳点 */
    const trend = [];
    const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const label = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const hit = trendRows.filter(function (r) { return r.label === label; })[0];
      trend.push({ label: label, weekday: '周' + dayNames[d.getDay()], value: hit ? hit.value : 0 });
    }

    ok(res, {
      cards: {
        songs: songRows[0].total || 0,
        songsOffline: Number(songRows[0].offline || 0),
        users: userRows[0].total || 0,
        usersDisabled: Number(userRows[0].disabled || 0),
        posts: postRows[0].total || 0,
        postsHidden: Number(postRows[0].hidden || 0),
        favorites: favRows[0].total || 0,
        practiceHours: Math.round(Number(userRows[0].minutes || 0) / 60)
      },
      charts: {
        topSongs: topSongs.map(function (r) { return { label: r.name, value: r.views }; }),
        typeDist: typeDist,
        userTrend: trend
      }
    });
  } catch (err) { next(err); }
});

/* ============================================================
 * 五、后台 · 曲谱管理
 * ============================================================ */

router.get('/admin/songs', auth.requireAdmin, async function (req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const status = req.query.status;
    const pager = pagination(req, 8);
    const where = [];
    const params = [];

    if (keyword) {
      where.push('(name LIKE ? OR artist LIKE ? OR uploader LIKE ?)');
      params.push('%' + keyword + '%', '%' + keyword + '%', '%' + keyword + '%');
    }
    if (status === '0' || status === '1') {
      where.push('status = ?');
      params.push(Number(status));
    }
    const whereSql = where.length ? ' WHERE ' + where.join(' AND ') : '';

    const totalRows = await db.query('SELECT COUNT(*) AS cnt FROM zjh_song' + whereSql, params);
    const rows = await db.query(
      'SELECT * FROM zjh_song' + whereSql + ' ORDER BY id DESC LIMIT ? OFFSET ?',
      params.concat([pager.pageSize, pager.offset])
    );

    ok(res, {
      list: rows.map(songFromRow),
      total: totalRows[0].cnt,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(totalRows[0].cnt / pager.pageSize))
    });
  } catch (err) { next(err); }
});

router.post('/admin/songs', auth.requireAdmin, async function (req, res, next) {
  try {
    const error = validateSong(req.body);
    if (error) { return fail(res, 400, 4005, error); }

    const base = defaultPayload({
      album: text(req.body.album, 120),
      cover: text(req.body.cover, 200)
    });
    const built = songFields(req.body, base);
    const result = await db.query(
      'INSERT INTO zjh_song (name, artist, album, types, key_name, tempo, views, favors, difficulty, cover, uploader, status, payload) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      built.columns.concat([toInt(req.body.status, 1) === 0 ? 0 : 1, JSON.stringify(built.payload)])
    );
    const rows = await db.query('SELECT * FROM zjh_song WHERE id = ?', [result.insertId]);
    ok(res, songFromRow(rows[0]), '曲谱已新增');
  } catch (err) { next(err); }
});

router.put('/admin/songs/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const rows = await db.query('SELECT * FROM zjh_song WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) { return fail(res, 404, 4041, '曲谱不存在'); }
    const error = validateSong(req.body);
    if (error) { return fail(res, 400, 4005, error); }

    const current = songFromRow(rows[0]);
    const built = songFields(req.body, current);
    await db.query(
      'UPDATE zjh_song SET name = ?, artist = ?, album = ?, types = ?, key_name = ?, tempo = ?, ' +
      'views = ?, favors = ?, difficulty = ?, cover = ?, uploader = ?, status = ?, payload = ? WHERE id = ?',
      built.columns.concat([
        req.body.status === undefined ? rows[0].status : (toInt(req.body.status, 1) === 0 ? 0 : 1),
        JSON.stringify(built.payload), id
      ])
    );
    const updated = await db.query('SELECT * FROM zjh_song WHERE id = ?', [id]);
    ok(res, songFromRow(updated[0]), '曲谱已更新');
  } catch (err) { next(err); }
});

/* 上下架：只改状态，不动内容 */
router.patch('/admin/songs/:id/status', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const status = toInt(req.body.status, -1);
    if (status !== 0 && status !== 1) { return fail(res, 400, 4006, '状态只能是 0 或 1'); }
    const result = await db.query('UPDATE zjh_song SET status = ? WHERE id = ?', [status, id]);
    if (!result.affectedRows) { return fail(res, 404, 4041, '曲谱不存在'); }
    ok(res, { id: id, status: status }, status === 1 ? '曲谱已上架' : '曲谱已下架');
  } catch (err) { next(err); }
});

router.delete('/admin/songs/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const result = await db.query('DELETE FROM zjh_song WHERE id = ?', [id]);
    if (!result.affectedRows) { return fail(res, 404, 4041, '曲谱不存在'); }
    await db.query('DELETE FROM zjh_favorite WHERE song_id = ?', [id]);
    ok(res, { id: id }, '曲谱已删除');
  } catch (err) { next(err); }
});

/* ============================================================
 * 六、后台 · 用户管理
 * ============================================================ */

router.get('/admin/users', auth.requireAdmin, async function (req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const pager = pagination(req, 8);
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

    ok(res, {
      list: rows.map(function (row) {
        return {
          id: row.id, account: row.account, nickname: row.nickname, avatar: row.avatar,
          instrument: row.instrument, minutes: row.minutes, status: row.status,
          createdAt: row.created_at
        };
      }),
      total: totalRows[0].cnt,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(totalRows[0].cnt / pager.pageSize))
    });
  } catch (err) { next(err); }
});

router.patch('/admin/users/:id/status', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const status = toInt(req.body.status, -1);
    if (status !== 0 && status !== 1) { return fail(res, 400, 4007, '状态只能是 0 或 1'); }
    const result = await db.query('UPDATE zjh_user SET status = ? WHERE id = ? AND role = ?', [status, id, 'user']);
    if (!result.affectedRows) { return fail(res, 404, 4042, '用户不存在'); }
    if (status === 0) { await db.query('DELETE FROM zjh_auth_token WHERE user_id = ?', [id]); }
    ok(res, { id: id, status: status }, status === 1 ? '账号已启用' : '账号已禁用');
  } catch (err) { next(err); }
});

router.delete('/admin/users/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const result = await db.query('DELETE FROM zjh_user WHERE id = ? AND role = ?', [id, 'user']);
    if (!result.affectedRows) { return fail(res, 404, 4042, '用户不存在'); }
    await db.query('DELETE FROM zjh_auth_token WHERE user_id = ?', [id]);
    ok(res, { id: id }, '用户已删除');
  } catch (err) { next(err); }
});

/* 新增用户：账号唯一，密码走 scrypt 加盐入库，角色固定 user */
router.post('/admin/users', auth.requireAdmin, async function (req, res, next) {
  try {
    const account = text(req.body.account, 60);
    if (!/^[0-9A-Za-z_@.\-]{4,60}$/.test(account)) {
      return fail(res, 400, 4005, '账号需为 4–60 位字母、数字或 _ - @ . 组合');
    }
    const nickname = text(req.body.nickname, 60);
    if (!nickname) { return fail(res, 400, 4005, '昵称不能为空'); }
    const password = text(req.body.password, 32) || 'zjh123456';
    if (password.length < 6) { return fail(res, 400, 4006, '密码至少 6 位'); }

    const exists = await db.query('SELECT id FROM zjh_user WHERE account = ? LIMIT 1', [account]);
    if (exists.length) { return fail(res, 409, 4090, '该账号已存在'); }

    const result = await db.query(
      'INSERT INTO zjh_user (account, password_hash, nickname, avatar, instrument, minutes, ' +
      'location, gender, bio, role, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        account, auth.hashPassword(password), nickname,
        text(req.body.avatar, 200) || 'assets/images/avatar-6.svg',
        text(req.body.instrument, 40) || '木吉他',
        Math.max(0, toInt(req.body.minutes, 0)),
        text(req.body.location, 60) || '地球',
        text(req.body.gender, 10) || '保密',
        text(req.body.bio, 200),
        'user',
        toInt(req.body.status, 1) === 0 ? 0 : 1
      ]
    );
    ok(res, { id: result.insertId, account: account, nickname: nickname }, '用户已新增');
  } catch (err) { next(err); }
});

/* 编辑用户：昵称/头像/乐器/练琴时长/状态，密码留空表示不修改 */
router.put('/admin/users/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const rows = await db.query('SELECT * FROM zjh_user WHERE id = ? AND role = ? LIMIT 1', [id, 'user']);
    if (!rows.length) { return fail(res, 404, 4042, '用户不存在'); }
    if (req.body.nickname !== undefined && !text(req.body.nickname, 60)) {
      return fail(res, 400, 4005, '昵称不能为空');
    }

    const sets = [];
    const params = [];
    const fields = [
      ['nickname', 60], ['avatar', 200], ['instrument', 40],
      ['location', 60], ['gender', 10], ['bio', 200]
    ];
    fields.forEach(function (pair) {
      if (req.body[pair[0]] !== undefined) {
        sets.push(pair[0] + ' = ?');
        params.push(text(req.body[pair[0]], pair[1]));
      }
    });
    if (req.body.minutes !== undefined) {
      sets.push('minutes = ?');
      params.push(Math.max(0, toInt(req.body.minutes, 0)));
    }
    if (req.body.status !== undefined) {
      const status = toInt(req.body.status, -1);
      if (status !== 0 && status !== 1) { return fail(res, 400, 4007, '状态只能是 0 或 1'); }
      sets.push('status = ?');
      params.push(status);
      if (status === 0) { await db.query('DELETE FROM zjh_auth_token WHERE user_id = ?', [id]); }
    }
    if (req.body.password) {
      const password = text(req.body.password, 32);
      if (password.length < 6) { return fail(res, 400, 4006, '密码至少 6 位'); }
      sets.push('password_hash = ?');
      params.push(auth.hashPassword(password));
    }
    if (!sets.length) { return fail(res, 400, 4010, '没有需要更新的字段'); }

    params.push(id);
    await db.query('UPDATE zjh_user SET ' + sets.join(', ') + ' WHERE id = ? AND role = ?', params.concat(['user']));
    ok(res, { id: id }, '用户已更新');
  } catch (err) { next(err); }
});

/* ============================================================
 * 七、后台 · 社区管理
 * ============================================================ */

router.get('/admin/posts', auth.requireAdmin, async function (req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const pager = pagination(req, 8);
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

    ok(res, {
      list: rows.map(function (row) {
        return {
          id: row.id, userName: row.user_name, avatar: row.avatar, topic: row.topic,
          content: row.content, likes: row.likes, comments: row.comments,
          status: row.status, pinned: row.pinned, createdAt: row.created_at
        };
      }),
      total: totalRows[0].cnt,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(totalRows[0].cnt / pager.pageSize))
    });
  } catch (err) { next(err); }
});

/* 隐藏 / 显示 / 置顶 / 取消置顶：按传入字段更新 */
router.patch('/admin/posts/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const sets = [];
    const params = [];

    if (req.body.status !== undefined) {
      const status = toInt(req.body.status, -1);
      if (status !== 0 && status !== 1) { return fail(res, 400, 4008, '状态只能是 0 或 1'); }
      sets.push('status = ?');
      params.push(status);
    }
    if (req.body.pinned !== undefined) {
      const pinned = toInt(req.body.pinned, -1);
      if (pinned !== 0 && pinned !== 1) { return fail(res, 400, 4009, '置顶标记只能是 0 或 1'); }
      sets.push('pinned = ?');
      params.push(pinned);
    }
    if (!sets.length) { return fail(res, 400, 4010, '没有需要更新的字段'); }

    params.push(id);
    const result = await db.query('UPDATE zjh_post SET ' + sets.join(', ') + ' WHERE id = ?', params);
    if (!result.affectedRows) { return fail(res, 404, 4043, '动态不存在'); }
    ok(res, { id: id }, '动态已更新');
  } catch (err) { next(err); }
});

router.delete('/admin/posts/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const result = await db.query('DELETE FROM zjh_post WHERE id = ?', [id]);
    if (!result.affectedRows) { return fail(res, 404, 4043, '动态不存在'); }
    ok(res, { id: id }, '动态已删除');
  } catch (err) { next(err); }
});

/* 新增动态：正文必填，作者缺省取当前管理员昵称 */
router.post('/admin/posts', auth.requireAdmin, async function (req, res, next) {
  try {
    const content = text(req.body.content, 600);
    if (!content) { return fail(res, 400, 4005, '动态正文不能为空'); }
    const userName = text(req.body.userName, 60) || (req.user && req.user.nickname) || '后台运营';
    const result = await db.query(
      'INSERT INTO zjh_post (user_name, avatar, topic, content, likes, comments, status, pinned, payload) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)',
      [
        userName,
        text(req.body.avatar, 200) || 'assets/images/avatar-2.svg',
        text(req.body.topic, 40) || '推荐',
        content,
        Math.max(0, toInt(req.body.likes, 0)),
        Math.max(0, toInt(req.body.comments, 0)),
        toInt(req.body.status, 1) === 0 ? 0 : 1,
        toInt(req.body.pinned, 0) === 1 ? 1 : 0
      ]
    );
    const rows = await db.query('SELECT * FROM zjh_post WHERE id = ?', [result.insertId]);
    ok(res, {
      id: rows[0].id, userName: rows[0].user_name, topic: rows[0].topic,
      content: rows[0].content, createdAt: rows[0].created_at
    }, '动态已新增');
  } catch (err) { next(err); }
});

/* 编辑动态：正文/话题/作者/点赞数与状态，可同时改置顶 */
router.put('/admin/posts/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const rows = await db.query('SELECT id FROM zjh_post WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) { return fail(res, 404, 4043, '动态不存在'); }

    const sets = [];
    const params = [];
    if (req.body.content !== undefined) {
      const content = text(req.body.content, 600);
      if (!content) { return fail(res, 400, 4005, '动态正文不能为空'); }
      sets.push('content = ?');
      params.push(content);
    }
    if (req.body.topic !== undefined) { sets.push('topic = ?'); params.push(text(req.body.topic, 40)); }
    if (req.body.userName !== undefined) { sets.push('user_name = ?'); params.push(text(req.body.userName, 60)); }
    if (req.body.likes !== undefined) { sets.push('likes = ?'); params.push(Math.max(0, toInt(req.body.likes, 0))); }
    if (req.body.comments !== undefined) { sets.push('comments = ?'); params.push(Math.max(0, toInt(req.body.comments, 0))); }
    if (req.body.status !== undefined) {
      const status = toInt(req.body.status, -1);
      if (status !== 0 && status !== 1) { return fail(res, 400, 4008, '状态只能是 0 或 1'); }
      sets.push('status = ?');
      params.push(status);
    }
    if (req.body.pinned !== undefined) {
      const pinned = toInt(req.body.pinned, -1);
      if (pinned !== 0 && pinned !== 1) { return fail(res, 400, 4009, '置顶标记只能是 0 或 1'); }
      sets.push('pinned = ?');
      params.push(pinned);
    }
    if (!sets.length) { return fail(res, 400, 4010, '没有需要更新的字段'); }

    params.push(id);
    await db.query('UPDATE zjh_post SET ' + sets.join(', ') + ' WHERE id = ?', params);
    ok(res, { id: id }, '动态已更新');
  } catch (err) { next(err); }
});

/* ============================================================
 * 八、后台 · 谱豆流水
 * ============================================================ */

router.get('/admin/beans', auth.requireAdmin, async function (req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const pager = pagination(req, 8);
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

    ok(res, {
      list: rows.map(function (row) {
        return {
          id: row.id, userId: row.user_id, action: row.action, amount: row.amount,
          status: row.status, nickname: row.nickname || '—', createdAt: row.created_at
        };
      }),
      total: totalRows[0].cnt,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(totalRows[0].cnt / pager.pageSize))
    });
  } catch (err) { next(err); }
});

/* 新增谱豆流水：支持按 userId 或账号/昵称定位用户，正数为收入 */
router.post('/admin/beans', auth.requireAdmin, async function (req, res, next) {
  try {
    const action = text(req.body.action, 80);
    if (!action) { return fail(res, 400, 4005, '流水动作不能为空'); }
    const amount = toInt(req.body.amount, NaN);
    if (!Number.isFinite(amount) || amount === 0) { return fail(res, 400, 4006, '谱豆数量需为非 0 整数'); }

    let userId = toInt(req.body.userId, 0);
    if (!userId) {
      const account = text(req.body.account, 60);
      if (!account) { return fail(res, 400, 4005, '请指定用户（userId 或账号）'); }
      const users = await db.query(
        'SELECT id FROM zjh_user WHERE account = ? OR nickname = ? LIMIT 1', [account, account]
      );
      if (!users.length) { return fail(res, 404, 4042, '用户不存在'); }
      userId = users[0].id;
    }

    const result = await db.query(
      'INSERT INTO zjh_bean_log (user_id, action, amount, status) VALUES (?, ?, ?, ?)',
      [userId, action, amount, text(req.body.status, 20) || '已完成']
    );
    ok(res, { id: result.insertId, userId: userId, amount: amount }, '流水已新增');
  } catch (err) { next(err); }
});

/* 编辑流水：动作/数量/状态 */
router.put('/admin/beans/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const rows = await db.query('SELECT id FROM zjh_bean_log WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) { return fail(res, 404, 4044, '流水不存在'); }

    const sets = [];
    const params = [];
    if (req.body.action !== undefined) {
      const action = text(req.body.action, 80);
      if (!action) { return fail(res, 400, 4005, '流水动作不能为空'); }
      sets.push('action = ?');
      params.push(action);
    }
    if (req.body.amount !== undefined) {
      const amount = toInt(req.body.amount, NaN);
      if (!Number.isFinite(amount) || amount === 0) { return fail(res, 400, 4006, '谱豆数量需为非 0 整数'); }
      sets.push('amount = ?');
      params.push(amount);
    }
    if (req.body.status !== undefined) { sets.push('status = ?'); params.push(text(req.body.status, 20)); }
    if (!sets.length) { return fail(res, 400, 4010, '没有需要更新的字段'); }

    params.push(id);
    await db.query('UPDATE zjh_bean_log SET ' + sets.join(', ') + ' WHERE id = ?', params);
    ok(res, { id: id }, '流水已更新');
  } catch (err) { next(err); }
});

router.delete('/admin/beans/:id', auth.requireAdmin, async function (req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const result = await db.query('DELETE FROM zjh_bean_log WHERE id = ?', [id]);
    if (!result.affectedRows) { return fail(res, 404, 4044, '流水不存在'); }
    ok(res, { id: id }, '流水已删除');
  } catch (err) { next(err); }
});

module.exports = router;
