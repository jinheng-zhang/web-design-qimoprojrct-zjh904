/* ============================================================
 * 有谱么 APP 复刻 · 接口总入口（routes 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：把各业务路由按模块挂到 /api 下，形成统一接口清单
 * 说明：新增模块只需在此处加一行 use，app.js 不必改动
 * ============================================================ */

'use strict';

const express = require('express');

const contentRoutes = require('./content');
const authRoutes = require('./auth');
const adminRoutes = require('./admin');
const aiRoutes = require('./ai');
const knowledgeRoutes = require('./knowledge');
const sessionRoutes = require('./session');

const router = express.Router();

/* 业务：前台内容 + 账号 + 后台管理 */
router.use(contentRoutes);
router.use(authRoutes);
router.use(adminRoutes);

/* LLM 应用：对话、知识库、会话与评审 */
router.use('/ai', aiRoutes);
router.use('/knowledge', knowledgeRoutes);
router.use('/session', sessionRoutes);

module.exports = router;
