/* ============================================================
 * 有谱么 APP 复刻 · 统计模型（models 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台首页统计卡片与三个图表的数据来源（全部取自 SQL 聚合）
 * 说明：曲谱、用户、动态三张表各自取聚合值，谱型分布与 7 日趋势在内存中补点
 * ============================================================ */

'use strict';

const db = require('../config/db');
const songModel = require('./songModel');
const userModel = require('./userModel');
const postModel = require('./postModel');

/* 曲谱总数与下架数 */
async function songStats() {
  const rows = await db.query('SELECT COUNT(*) AS total, SUM(status = 0) AS offline FROM zjh_song');
  return rows[0];
}

/* 收藏总数 */
async function favoriteCount() {
  const rows = await db.query('SELECT COUNT(*) AS total FROM zjh_favorite');
  return rows[0].total || 0;
}

/* 谱型分布：一首曲谱可能属于多个谱型，按 / 拆分后逐类计数 */
function typeDistribution(rows) {
  const map = {};
  rows.forEach(function (row) {
    String(row.types || '').split(' / ').forEach(function (t) {
      const label = t.trim();
      if (label) { map[label] = (map[label] || 0) + 1; }
    });
  });
  return Object.keys(map).map(function (label) {
    return { label: label, value: map[label] };
  }).sort(function (a, b) { return b.value - a.value; });
}

/* 7 日注册趋势：补齐没有注册记录的日期，折线图才不会跳点 */
function fillTrend(rows) {
  const trend = [];
  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const label = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const hit = rows.filter(function (r) { return r.label === label; })[0];
    trend.push({ label: label, weekday: '周' + dayNames[d.getDay()], value: hit ? hit.value : 0 });
  }
  return trend;
}

/* 后台仪表盘一次性汇总 */
async function overview() {
  const songs = await songStats();
  const users = await userModel.statsOfUsers();
  const posts = await postModel.stats();
  const favorites = await favoriteCount();

  const topSongs = await songModel.topByViews(6);
  const typeRows = await songModel.typesOfOnline();
  const trendRows = await userModel.recentRegistrations();

  return {
    cards: {
      songs: songs.total || 0,
      songsOffline: Number(songs.offline || 0),
      users: users.total || 0,
      usersDisabled: Number(users.disabled || 0),
      posts: posts.total || 0,
      postsHidden: Number(posts.hidden || 0),
      favorites: favorites,
      practiceHours: Math.round(Number(users.minutes || 0) / 60)
    },
    charts: {
      topSongs: topSongs.map(function (r) { return { label: r.name, value: r.views }; }),
      typeDist: typeDistribution(typeRows),
      userTrend: fillTrend(trendRows)
    }
  };
}

module.exports = { overview: overview };
