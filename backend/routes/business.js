/* ============================================================
 * 有谱么 APP 复刻 · 业务接口路由（前台 + 后台）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：曲谱列表/详情、注册登录、后台统计、曲谱增删改查、
 *       用户与动态管理、谱豆流水、结构数据块查询
 * 说明：统一响应 { code, msg, data }；管理接口均需管理员令牌
 * ============================================================ */

'use strict';

const express = require('express');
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

/* ============================================================
 * 八、后台 · 谱豆流水
 * ============================================================ */

router.get('/admin/beans', auth.requireAdmin, async function (req, res, next) {
  try {
    const pager = pagination(req, 8);
    const totalRows = await db.query('SELECT COUNT(*) AS cnt FROM zjh_bean_log');
    const rows = await db.query(
      'SELECT b.id, b.action, b.amount, b.status, b.created_at, u.nickname ' +
      'FROM zjh_bean_log b LEFT JOIN zjh_user u ON u.id = b.user_id ' +
      'ORDER BY b.id DESC LIMIT ? OFFSET ?',
      [pager.pageSize, pager.offset]
    );

    ok(res, {
      list: rows.map(function (row) {
        return {
          id: row.id, action: row.action, amount: row.amount, status: row.status,
          nickname: row.nickname || '—', createdAt: row.created_at
        };
      }),
      total: totalRows[0].cnt,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(totalRows[0].cnt / pager.pageSize))
    });
  } catch (err) { next(err); }
});

module.exports = router;
