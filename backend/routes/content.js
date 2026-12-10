/* ============================================================
 * 有谱么 APP 复刻 · 前台内容路由（routes 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：结构数据块、社区、曲谱、搜索的地址映射
 * 说明：路由文件只写「路径 → 控制器」，不写业务判断，便于一眼看清接口清单
 * ============================================================ */

'use strict';

const express = require('express');
const content = require('../controllers/contentController');

const router = express.Router();

/* ---------- 结构数据块（与 data/*.json 同结构） ---------- */
router.get('/categories', content.categories);
router.get('/artists', content.artists);
router.get('/banners', content.banners);
router.get('/ranking', content.ranking);
router.get('/user/profile', content.userProfile);
router.get('/practice', content.practice);

/* ---------- 社区动态 ---------- */
router.get('/posts', content.listPosts);
router.get('/posts/:id', content.showPost);

/* ---------- 曲谱 ---------- */
router.get('/songs', content.listSongs);
router.get('/songs/:id', content.showSong);

/* ---------- 独立搜索 ---------- */
router.get('/search', content.search);

module.exports = router;
