/* ============================================================
 * 有谱么 APP 复刻 · 曲谱模型（models 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：zjh_song 表的全部读写：前台列表/详情/搜索，后台增删改查与上下架
 * 说明：本层只做 SQL 与行结构转换，不做 HTTP 判断；错误由控制器转成响应
 * ============================================================ */

'use strict';

const db = require('../config/db');
const helper = require('../utils/helper');

const text = helper.text;
const toInt = helper.toInt;

/* ============================================================
 * 功能名称：曲谱行 → 页面对象
 * 作用：把数据库列名（key_name / created_at）换成页面使用的字段名，
 *       并把 payload 里的段落、版本等结构合并进来
 * ============================================================ */
function fromRow(row) {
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

/* 新增曲谱的默认段落：保证详情页拿到新数据也能直接渲染 */
function defaultPayload(input) {
  return {
    versions: ['和弦谱'],
    scoreVersions: [],
    sections: [
      { name: '主歌', lines: [{ segments: [['C', ''], ['G', ''], ['Am', ''], ['F', '']] }] },
      { name: '副歌', lines: [{ segments: [['F', ''], ['G', ''], ['C', ''], ['C', '']] }] }
    ],
    album: input.album,
    cover: input.cover
  };
}

/* 字段校验：返回错误文案，通过则返回空字符串 */
function validate(input) {
  if (!text(input.name)) { return '曲名不能为空'; }
  const tempo = toInt(input.tempo, 80);
  if (tempo < 40 || tempo > 220) { return '拍速需在 40–220 BPM 之间'; }
  if (input.status !== undefined && [0, 1, '0', '1'].indexOf(input.status) === -1) {
    return '状态只能是 0（下架）或 1（上架）';
  }
  return '';
}

/* 组装写库字段：列顺序与 INSERT / UPDATE 语句一一对应 */
function buildFields(input, base) {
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
 * 查询
 * ============================================================ */

/* 前台列表：只返回上架曲谱，支持关键词与谱型筛选 */
async function listPublic(keyword, type, pager) {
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
  return { rows: rows.map(fromRow), total: totalRows[0].cnt };
}

/* 搜索：曲名 / 歌手 / 上传者 / 谱型模糊匹配，曲名开头命中优先 */
async function search(keyword, pager) {
  const like = '%' + keyword + '%';
  const whereSql = ' WHERE status = 1 AND (name LIKE ? OR artist LIKE ? OR uploader LIKE ? OR types LIKE ?)';
  const params = [like, like, like, like];

  const totalRows = await db.query('SELECT COUNT(*) AS cnt FROM zjh_song' + whereSql, params);
  const rows = await db.query(
    'SELECT * FROM zjh_song' + whereSql + ' ORDER BY (name LIKE ?) DESC, views DESC LIMIT ? OFFSET ?',
    params.concat([keyword + '%', pager.pageSize, pager.offset])
  );
  return { rows: rows.map(fromRow), total: totalRows[0].cnt };
}

/* 详情：找不到返回 null */
async function findById(id) {
  const rows = await db.query('SELECT * FROM zjh_song WHERE id = ? LIMIT 1', [id]);
  return rows.length ? fromRow(rows[0]) : null;
}

/* 原始行：编辑时作为 payload 基线与状态基线 */
async function findRowById(id) {
  const rows = await db.query('SELECT * FROM zjh_song WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

/* 后台列表：可按关键词与上下架状态筛选 */
async function listAdmin(keyword, status, pager) {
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
  return { rows: rows.map(fromRow), total: totalRows[0].cnt };
}

/* 后台统计用：播放量前 N */
async function topByViews(limit) {
  return db.query(
    'SELECT name, views FROM zjh_song WHERE status = 1 ORDER BY views DESC LIMIT ?', [limit]
  );
}

/* 后台统计用：上架曲谱的谱型列 */
async function typesOfOnline() {
  return db.query("SELECT types FROM zjh_song WHERE status = 1");
}

/* ============================================================
 * 写入
 * ============================================================ */

async function create(input) {
  const base = defaultPayload({
    album: text(input.album, 120),
    cover: text(input.cover, 200)
  });
  const built = buildFields(input, base);

  const result = await db.query(
    'INSERT INTO zjh_song (name, artist, album, types, key_name, tempo, views, favors, difficulty, cover, uploader, status, payload) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    built.columns.concat([toInt(input.status, 1) === 0 ? 0 : 1, JSON.stringify(built.payload)])
  );
  return result.insertId;
}

async function update(id, input, current) {
  const built = buildFields(input, current);

  await db.query(
    'UPDATE zjh_song SET name = ?, artist = ?, album = ?, types = ?, key_name = ?, tempo = ?, ' +
    'views = ?, favors = ?, difficulty = ?, cover = ?, uploader = ?, status = ?, payload = ? WHERE id = ?',
    built.columns.concat([
      input.status === undefined ? current.status : (toInt(input.status, 1) === 0 ? 0 : 1),
      JSON.stringify(built.payload), id
    ])
  );
}

/* 上下架：只改状态，不动内容 */
async function setStatus(id, status) {
  const result = await db.query('UPDATE zjh_song SET status = ? WHERE id = ?', [status, id]);
  return result.affectedRows;
}

/* 删除曲谱，同时清掉其收藏记录 */
async function remove(id) {
  const result = await db.query('DELETE FROM zjh_song WHERE id = ?', [id]);
  if (result.affectedRows) {
    await db.query('DELETE FROM zjh_favorite WHERE song_id = ?', [id]);
  }
  return result.affectedRows;
}

module.exports = {
  fromRow: fromRow,
  defaultPayload: defaultPayload,
  validate: validate,
  buildFields: buildFields,
  listPublic: listPublic,
  search: search,
  findById: findById,
  findRowById: findRowById,
  listAdmin: listAdmin,
  topByViews: topByViews,
  typesOfOnline: typesOfOnline,
  create: create,
  update: update,
  setStatus: setStatus,
  remove: remove
};
