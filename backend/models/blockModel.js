/* ============================================================
 * 有谱么 APP 复刻 · 结构数据块模型（models 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：读取 zjh_content_block 中与 data/*.json 同结构的页面数据块
 * 说明：分类、歌手、轮播、榜单、我的、练琴日历都走这里，前台无需关心存储
 * ============================================================ */

'use strict';

const db = require('../config/db');

/* 读取一个数据块：库中没有时返回 null，由控制器决定是否回退静态 JSON */
async function read(key) {
  const rows = await db.query(
    'SELECT payload FROM zjh_content_block WHERE block_key = ? LIMIT 1', [key]
  );
  if (!rows.length) { return null; }

  const payload = rows[0].payload;
  return typeof payload === 'string' ? JSON.parse(payload) : payload;
}

module.exports = { read: read };
