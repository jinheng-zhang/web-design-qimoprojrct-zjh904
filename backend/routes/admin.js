/* ============================================================
 * 有谱么 APP 复刻 · 后台路由（routes 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：统计 + 曲谱 / 用户 / 动态 / 谱豆四个实体的增删改查地址映射
 * 说明：本文件统一挂 requireAdmin，控制器内不再重复判断角色
 * ============================================================ */

'use strict';

const express = require('express');
const guard = require('../middleware/auth');
const stats = require('../controllers/statsController');
const songs = require('../controllers/adminSongController');
const users = require('../controllers/adminUserController');
const posts = require('../controllers/adminPostController');
const beans = require('../controllers/adminBeanController');

const router = express.Router();

/* 整个后台都要求管理员令牌 */
router.use('/admin', guard.requireAdmin);

/* ---------- 仪表盘 ---------- */
router.get('/admin/stats', stats.overview);

/* ---------- 曲谱管理 ---------- */
router.get('/admin/songs', songs.list);
router.post('/admin/songs', songs.create);
router.put('/admin/songs/:id', songs.update);
router.patch('/admin/songs/:id/status', songs.setStatus);
router.delete('/admin/songs/:id', songs.remove);

/* ---------- 用户管理 ---------- */
router.get('/admin/users', users.list);
router.post('/admin/users', users.create);
router.put('/admin/users/:id', users.update);
router.patch('/admin/users/:id/status', users.setStatus);
router.delete('/admin/users/:id', users.remove);

/* ---------- 社区管理 ---------- */
router.get('/admin/posts', posts.list);
router.post('/admin/posts', posts.create);
router.patch('/admin/posts/:id', posts.patch);
router.put('/admin/posts/:id', posts.update);
router.delete('/admin/posts/:id', posts.remove);

/* ---------- 谱豆流水 ---------- */
router.get('/admin/beans', beans.list);
router.post('/admin/beans', beans.create);
router.put('/admin/beans/:id', beans.update);
router.delete('/admin/beans/:id', beans.remove);

module.exports = router;
