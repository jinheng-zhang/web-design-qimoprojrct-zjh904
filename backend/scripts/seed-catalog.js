/* ============================================================
 * 有谱么 APP 复刻 · 业务数据导入脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：把 data/*.json 的业务数据幂等导入 MySQL
 * 用法：node db/seed-catalog.js          仅补缺失数据（启动时自动调用）
 *       node db/seed-catalog.js --force  清空业务表后重新导入
 * 说明：使用 INSERT IGNORE，重复执行不会覆盖后台已修改的数据
 * ============================================================ */

'use strict';

require('dotenv').config();

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const auth = require('../services/auth');

const DATA_DIR = path.join(__dirname, '..', '..', 'frontend', 'data');

function readJSON(name) {
  const file = path.join(DATA_DIR, name);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function cfg() {
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'youpume_llm',
    charset: 'utf8mb4',
    /* MySQL 8 默认 caching_sha2_password；本地非 TLS 连接需允许索取 RSA 公钥 */
    allowPublicKeyRetrieval: true
  };
}

/* ============================================================
 * 功能名称：导入曲谱
 * 作用：data/songs.json → zjh_song，payload 保留完整对象
 * ============================================================ */
async function seedSongs(conn) {
  const data = readJSON('songs.json');
  const rows = data.songs.map(function (song) {
    return [
      song.id, song.name, song.artist || '', song.album || '',
      (song.types || []).join(' / '), song.key || 'C', song.tempo || 80,
      song.views || 0, song.favors || 0, song.difficulty || 1,
      song.cover || '', song.uploader || '', 1,
      JSON.stringify(song)
    ];
  });
  const [result] = await conn.query(
    'INSERT IGNORE INTO zjh_song ' +
    '(id, name, artist, album, types, key_name, tempo, views, favors, difficulty, cover, uploader, status, payload) VALUES ?',
    [rows]
  );
  return result.affectedRows;
}

/* ============================================================
 * 功能名称：导入用户
 * 作用：练琴榜 8 位琴友 + 管理员 + 演示账号写入 zjh_user
 * 关键实现思路：练琴榜用户没有密码（不可登录），仅作为后台用户数据；
 *              管理员与演示账号使用 scrypt 哈希，注册时间按天错开，
 *              使后台「近 7 日新增用户」折线图有真实数据
 * ============================================================ */
async function seedUsers(conn) {
  const ranking = readJSON('ranking.json');
  const rows = [];

  ranking.practiceUsers.forEach(function (u) {
    rows.push([
      'practice_' + String(u.rank).padStart(2, '0'),
      '', u.name, u.avatar || '', u.instrument || '木吉他', u.minutes || 0,
      '地球', '保密', '', 'user', 1,
      new Date(Date.now() - u.rank * 86400000)
    ]);
  });

  rows.push([
    'admin', auth.hashPassword('zjh@904'), '有谱么管理员',
    'assets/images/avatar-6.svg', '木吉他', 0, '地球', '保密', '', 'admin', 1, new Date()
  ]);
  rows.push([
    '24001010904', auth.hashPassword('zjh123456'), 'Hengx1ng',
    'assets/images/avatar-6.svg', '木吉他', 1260, '地球', '男', '每天练一点，慢慢来。', 'user', 1,
    new Date(Date.now() - 3 * 86400000)
  ]);

  const [result] = await conn.query(
    'INSERT IGNORE INTO zjh_user ' +
    '(account, password_hash, nickname, avatar, instrument, minutes, location, gender, bio, role, status, created_at) VALUES ?',
    [rows]
  );

  /* 演示数据：给主账号补两条历史设备令牌，让「当前登录」显示 3 台设备 */
  const me = await conn.query('SELECT id FROM zjh_user WHERE account = ? LIMIT 1', ['24001010904']);
  if (me[0].length) {
    const userId = me[0][0].id;
    await conn.query(
      'INSERT IGNORE INTO zjh_auth_token (token, user_id, expires_at, created_at) VALUES ?',
      [[
        [crypto.createHash('sha256').update('zjh-demo-phone-' + userId).digest('hex'), userId, new Date(Date.now() + 6 * 86400000), new Date(Date.now() - 2 * 3600000)],
        [crypto.createHash('sha256').update('zjh-demo-pad-' + userId).digest('hex'), userId, new Date(Date.now() + 6 * 86400000), new Date(Date.now() - 26 * 3600000)]
      ]]
    );
  }
  return result.affectedRows;
}

/* ============================================================
 * 功能名称：导入社区动态
 * ============================================================ */
async function seedPosts(conn) {
  const data = readJSON('community.json');
  const rows = data.posts.map(function (p) {
    return [
      p.id, (p.user && p.user.name) || '', (p.user && p.user.avatar) || '',
      p.topic || '', p.text || '', p.likes || 0,
      (p.comments || []).length, 1, 0, JSON.stringify(p),
      new Date(Date.now() - p.id * 3600000)
    ];
  });
  const [result] = await conn.query(
    'INSERT IGNORE INTO zjh_post ' +
    '(id, user_name, avatar, topic, content, likes, comments, status, pinned, payload, created_at) VALUES ?',
    [rows]
  );

  /* 早期建表时没有 payload 字段，这里补齐历史行的完整对象 */
  for (const post of data.posts) {
    await conn.query('UPDATE zjh_post SET payload = ? WHERE id = ? AND payload IS NULL',
      [JSON.stringify(post), post.id]);
  }
  return result.affectedRows;
}

/* ============================================================
 * 功能名称：导入谱豆流水（演示账号）
 * ============================================================ */
async function seedBeans(conn) {
  const user = readJSON('user.json');
  const [countRows] = await conn.query('SELECT COUNT(*) AS cnt FROM zjh_bean_log');
  if (countRows[0].cnt > 0) { return 0; }
  const demoId = await findUserId(conn, '24001010904');
  if (!demoId) { return 0; }

  const list = user.beansLog.slice();
  list.push({ date: '10-15', action: '收藏曲谱', amount: 2 });
  list.push({ date: '10-14', action: '发布动态', amount: 3 });
  list.push({ date: '10-13', action: '连续签到 3 天', amount: 8 });

  const rows = list.map(function (log) {
    return [demoId, log.action, log.amount, '已完成'];
  });
  const [result] = await conn.query(
    'INSERT INTO zjh_bean_log (user_id, action, amount, status) VALUES ?',
    [rows]
  );
  return result.affectedRows;
}

/* ============================================================
 * 功能名称：导入演示账号收藏
 * ============================================================ */
async function seedFavorites(conn) {
  const demoId = await findUserId(conn, '24001010904');
  if (!demoId) { return 0; }
  const rows = [1, 4, 8, 11].map(function (songId) {
    return [demoId, songId];
  });
  const [result] = await conn.query(
    'INSERT IGNORE INTO zjh_favorite (user_id, song_id) VALUES ?',
    [rows]
  );
  return result.affectedRows;
}

/* ============================================================
 * 功能名称：导入内容块
 * 作用：分类、歌手、轮播、榜单、个人资料、练琴统计整块入库
 * ============================================================ */
async function seedBlocks(conn) {
  const mapping = [
    ['categories', 'categories.json'],
    ['artists', 'artists.json'],
    ['banners', 'banners.json'],
    ['ranking', 'ranking.json'],
    ['user', 'user.json'],
    ['practice', 'practice.json']
  ];
  const rows = mapping.map(function (item) {
    return [item[0], JSON.stringify(readJSON(item[1]))];
  });
  /* 搜索页热搜词单独存为 songs_meta，避免与曲谱表重复 */
  rows.push(['songs_meta', JSON.stringify({ hotSearch: readJSON('songs.json').hotSearch || [] })]);
  const [result] = await conn.query(
    'INSERT IGNORE INTO zjh_content_block (block_key, payload) VALUES ?',
    [rows]
  );
  return result.affectedRows;
}

async function findUserId(conn, account) {
  const [rows] = await conn.query('SELECT id FROM zjh_user WHERE account = ? LIMIT 1', [account]);
  return rows.length ? rows[0].id : 0;
}

/* ============================================================
 * 功能名称：执行导入
 * 作用：供 server.js 启动自检与命令行调用
 * 参数：force 为 true 时先清空业务表
 * ============================================================ */
async function seed(options) {
  const force = !!(options && options.force);
  const conn = await mysql.createConnection(cfg());
  const summary = {};

  try {
    if (force) {
      for (const table of ['zjh_favorite', 'zjh_bean_log', 'zjh_post', 'zjh_auth_token', 'zjh_song', 'zjh_user', 'zjh_content_block']) {
        await conn.query('DELETE FROM `' + table + '`');
      }
      console.log('[业务数据] 已清空业务表（--force）');
    }

    summary.songs = await seedSongs(conn);
    summary.users = await seedUsers(conn);
    summary.posts = await seedPosts(conn);
    summary.beans = await seedBeans(conn);
    summary.favorites = await seedFavorites(conn);
    summary.blocks = await seedBlocks(conn);
    return summary;
  } finally {
    await conn.end();
  }
}

/* 直接运行：node db/seed-catalog.js [--force] */
if (require.main === module) {
  seed({ force: process.argv.indexOf('--force') !== -1 })
    .then(function (summary) {
      console.log('============================================================');
      console.log(' 业务数据导入完成（仅统计本次新增，已存在的数据会跳过）');
      console.log(' 曲谱 ' + summary.songs + ' 条 / 用户 ' + summary.users +
        ' 条 / 动态 ' + summary.posts + ' 条');
      console.log(' 谱豆 ' + summary.beans + ' 条 / 收藏 ' + summary.favorites +
        ' 条 / 内容块 ' + summary.blocks + ' 个');
      console.log('============================================================');
    })
    .catch(function (err) {
      console.error('[业务数据导入失败] ' + err.message);
      process.exit(1);
    });
}

module.exports = { seed: seed };
