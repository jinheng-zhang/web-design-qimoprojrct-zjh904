/* ============================================================
 * 有谱么 APP 复刻 · 账号路由（routes 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：注册、密码登录、验证码登录、微信登录、退出、我的资料与设备、注销
 * 说明：需要登录的接口统一挂 requireAuth，管理员接口另挂 requireAdmin
 * ============================================================ */

'use strict';

const express = require('express');
const authController = require('../controllers/authController');
const guard = require('../middleware/auth');

const router = express.Router();

/* ---------- 注册 / 密码登录 ---------- */
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', guard.requireAuth, authController.me);
router.post('/auth/logout', guard.requireAuth, authController.logout);

/* ---------- 验证码 / 微信一键登录 ---------- */
router.post('/auth/exists', authController.exists);
router.post('/auth/send-code', authController.sendCode);
router.post('/auth/login-code', authController.loginByCode);
router.post('/auth/wechat', authController.loginByWechat);

/* ---------- 我的资料 ---------- */
router.get('/me/profile', guard.requireAuth, authController.getProfile);
router.put('/me/profile', guard.requireAuth, authController.updateProfile);
router.get('/me/devices', guard.requireAuth, authController.devices);
router.delete('/me', guard.requireAuth, authController.removeMe);

module.exports = router;
