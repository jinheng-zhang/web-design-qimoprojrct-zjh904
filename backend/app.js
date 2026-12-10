/* ============================================================
 * 有谱么 APP 复刻 · 服务入口（app.js）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：装配 Express 应用：跨域、请求体解析、日志、静态资源、路由、错误处理、启动
 * 说明：本文件只做「组装」，业务在 controllers / models / services，符合分层结构
 * ============================================================ */

'use strict';

/* ---------- 加载环境变量（.env 只存在于服务端，不下发到前端） ---------- */
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const config = require('./config');
const db = require('./config/db');
const llm = require('./services/llm');
const requestLog = require('./middleware/requestLog');
const errors = require('./middleware/error');
const apiRoutes = require('./routes');

const app = express();

/* ============================================================
 * 全局中间件
 * ============================================================ */
app.use(cors());                                       /* 跨域：课程作业允许全部来源 */
app.use(express.json({ limit: '2mb' }));               /* 解析 JSON 请求体 */
app.use(express.urlencoded({ extended: true }));       /* 解析表单请求体 */
app.use(requestLog);                                   /* 请求日志：方法、路径、状态、耗时 */

/* ============================================================
 * 静态资源托管：页面、样式、脚本、图片、静态数据统一放在 frontend/
 * ============================================================ */
app.use(express.static(config.FRONTEND_DIR));
app.use('/uploads', express.static(config.UPLOAD_DIR));

/* ============================================================
 * 接口路由：统一 /api 前缀，模块清单见 routes/index.js
 * ============================================================ */
app.use('/api', apiRoutes);

/* ---------- 健康检查：前端据此判断是否走真实接口 ---------- */
app.get('/api/health', function (req, res) {
  const current = llm.resolvePlatform();
  res.json({
    code: 0,
    msg: 'ok',
    data: {
      service: 'youpume-llm-backend',
      platform: current.code,
      model: current.model,
      mocked: current.mock,
      db: db.isReady() ? 'connected' : 'disconnected',
      time: new Date().toISOString()
    }
  });
});

/* ---------- 404 与全局错误 ---------- */
app.use(errors.notFound);
app.use(errors.errorHandler);

/* ============================================================
 * 启动：先探测数据库连接，再补齐业务数据，最后监听端口
 * ============================================================ */
db.init()
  .then(function (connected) {
    if (!connected) { return connected; }

    /* 数据库可用时补齐业务种子数据（幂等，不会覆盖后台改动） */
    return require('./scripts/seed-catalog').seed().then(function (summary) {
      if (summary && (summary.songs || summary.users || summary.posts)) {
        console.log('[业务数据] 本次补齐：曲谱 ' + summary.songs + ' / 用户 ' +
          summary.users + ' / 动态 ' + summary.posts);
      }
      return connected;
    });
  })
  .then(function (connected) {
    const current = llm.resolvePlatform();

    app.listen(config.PORT, function () {
      const base = 'http://localhost:' + config.PORT;
      console.log('============================================================');
      console.log(' 有谱么 · LLM 应用设计后端已启动');
      console.log(' 监听端口   : ' + config.PORT + '（学号后三位 904）');
      console.log(' 大模型平台 : ' + current.name + '（' + current.code + '）');
      console.log(' 模型名称   : ' + current.model + (current.mock ? '  [Mock 模式]' : ''));
      console.log(' 数据库     : ' + (connected ? '已连接 ' + db.getConfig().DB_NAME : '未连接（会话将不做持久化）'));
      console.log(' 静态页面   : ' + base + '/index.html');
      console.log(' 后台管理   : ' + base + '/admin.html');
      console.log(' AI 导航页  : ' + base + '/ai.html');
      console.log('============================================================');
    });
  })
  .catch(function (err) {
    console.error('[启动失败] ' + err.message);
    process.exit(1);
  });

module.exports = app;
