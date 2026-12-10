/* ============================================================
 * 有谱么 APP 复刻 · 前台内容控制器（controllers 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：结构数据块、社区动态、曲谱列表/详情、独立搜索
 * 说明：控制器只做「取参数 → 调模型 → 组响应」，SQL 全部在 models 层
 * ============================================================ */

'use strict';

const blockModel = require('../models/blockModel');
const songModel = require('../models/songModel');
const postModel = require('../models/postModel');
const response = require('../utils/response');
const helper = require('../utils/helper');

const ok = response.ok;
const fail = response.fail;
const text = helper.text;

/* ============================================================
 * 一、结构数据块：分类、歌手、轮播、榜单、我的、练琴日历
 * 数据表与 data/*.json 同结构，前端无需区分来源
 * ============================================================ */
function readBlock(key) {
  return async function (req, res, next) {
    try {
      ok(res, await blockModel.read(key));
    } catch (err) { next(err); }
  };
}

const categories = readBlock('categories');
const artists = readBlock('artists');
const banners = readBlock('banners');
const ranking = readBlock('ranking');
const userProfile = readBlock('user');
const practice = readBlock('practice');

/* ============================================================
 * 二、社区动态（前台列表与详情）
 * ============================================================ */
async function listPosts(req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    ok(res, { posts: await postModel.listPublic(keyword) });
  } catch (err) { next(err); }
}

async function showPost(req, res, next) {
  try {
    const post = await postModel.findById(helper.toInt(req.params.id, 0));
    if (!post) { return fail(res, 404, 4044, '动态不存在'); }
    ok(res, post);
  } catch (err) { next(err); }
}

/* ============================================================
 * 三、曲谱（前台列表与详情）
 * ============================================================ */
async function listSongs(req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const type = text(req.query.type, 20);
    const pager = helper.pagination(req, 100);

    const result = await songModel.listPublic(keyword, type, pager);
    const meta = await blockModel.read('songs_meta');

    ok(res, {
      hotSearch: (meta && meta.hotSearch) || [],
      songs: result.rows,
      total: result.total,
      page: pager.page,
      pageSize: pager.pageSize
    });
  } catch (err) { next(err); }
}

async function showSong(req, res, next) {
  try {
    const song = await songModel.findById(helper.toInt(req.params.id, 0));
    if (!song) { return fail(res, 404, 4041, '曲谱不存在'); }
    ok(res, song);
  } catch (err) { next(err); }
}

/* ============================================================
 * 四、独立搜索：GET /api/search?kw=晴天
 * 指导书要求「列表、详情、搜索」三件套，此处单独成接口
 * ============================================================ */
async function search(req, res, next) {
  try {
    const keyword = text(req.query.kw || req.query.keyword || '', 40);
    if (!keyword) { return fail(res, 400, 4001, '请输入搜索关键词'); }

    const pager = helper.pagination(req, 20);
    const result = await songModel.search(keyword, pager);

    ok(res, {
      keyword: keyword,
      songs: result.rows,
      total: result.total,
      page: pager.page,
      pageSize: pager.pageSize
    });
  } catch (err) { next(err); }
}

module.exports = {
  categories: categories,
  artists: artists,
  banners: banners,
  ranking: ranking,
  userProfile: userProfile,
  practice: practice,
  listPosts: listPosts,
  showPost: showPost,
  listSongs: listSongs,
  showSong: showSong,
  search: search
};
