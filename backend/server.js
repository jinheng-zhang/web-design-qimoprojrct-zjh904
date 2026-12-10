/* ============================================================
 * 有谱么 APP 复刻 · LLM 应用设计后端服务主程序
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 时间：2026-12-10  使用模型：DeepSeek-V4.1-Flash
 * 说明：Express 中间层，屏蔽大模型 API Key、解决跨域、统一响应格式
 * ============================================================ */

'use strict';

/* ---------- 加载环境变量（.env 只存在于服务端，不下发到前端） ---------- */
require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const db = require('./db');
const llm = require('./services/llm');
const aiRoutes = require('./routes/ai');
const knowledgeRoutes = require('./routes/knowledge');
const sessionRoutes = require('./routes/session');
const businessRoutes = require('./routes/business');

const app = express();
const PORT = process.env.PORT || 8904;

/* ============================================================
 * 全局中间件
 * ============================================================ */

/* 跨域：本课程作业配置，允许全部来源访问 */
app.use(cors());

/* 解析 JSON 与表单请求体 */
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

/* 请求日志：打印方法、路径、耗时，便于取证与调试 */
app.use(function (req, res, next) {
  const start = Date.now();
  res.on('finish', function () {
    console.log('[请求] ' + req.method + ' ' + req.originalUrl +
      ' → ' + res.statusCode + ' (' + (Date.now() - start) + 'ms)');
  });
  next();
});

/* ============================================================
 * 静态资源托管
 * 说明：页面主体位于项目根目录（保持三级项目原有扁平结构），
 *      本次新增的 AI 页面位于 frontend/ 目录，一并托管。
 * ============================================================ */
app.use(express.static(path.join(__dirname, '..')));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

/* ============================================================
 * 接口路由：统一使用 /api/ 前缀
 * ============================================================ */
app.use('/api/ai', aiRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/session', sessionRoutes);
app.use('/api', businessRoutes);

/* ---------- 健康检查 ---------- */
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

/* ---------- 404 ---------- */
app.use(function (req, res) {
  res.status(404).json({ code: 4040, message: '接口不存在：' + req.originalUrl, msg: '接口不存在：' + req.originalUrl, data: null });
});

/* ---------- 全局错误处理 ---------- */
app.use(function (err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[错误] ' + (err && err.stack ? err.stack : err));
  res.status(500).json({
    code: 5000,
    message: '服务器内部错误：' + (err && err.message ? err.message : '未知错误'),
    msg: '服务器内部错误：' + (err && err.message ? err.message : '未知错误'),
    data: null
  });
});

/* ============================================================
 * 启动：先探测数据库连接，再监听端口
 * ============================================================ */
db.init()
  .then(function (connected) {
    /* 数据库可用时补齐业务种子数据（幂等，不会覆盖后台改动） */
    if (connected) {
      return require('./db/seed-catalog').seed().then(function (summary) {
        if (summary && (summary.songs || summary.users || summary.posts)) {
          console.log('[业务数据] 本次补齐：曲谱 ' + summary.songs + ' / 用户 ' +
            summary.users + ' / 动态 ' + summary.posts);
        }
        return connected;
      });
    }
    return connected;
  })
  .then(function (connected) {
    const current = llm.resolvePlatform();
    app.listen(PORT, function () {
      console.log('============================================================');
      console.log(' 有谱么 · LLM 应用设计后端已启动');
      console.log(' 监听端口   : ' + PORT + '（学号后三位 904）');
      console.log(' 大模型平台 : ' + current.name + '（' + current.code + '）');
      console.log(' 模型名称   : ' + current.model + (current.mock ? '  [Mock 模式]' : ''));
      console.log(' 数据库     : ' + (connected ? '已连接 ' + db.getConfig().DB_NAME : '未连接（会话将不做持久化）'));
      console.log(' 静态页面   : http://localhost:' + PORT + '/index.html');
      console.log(' 后台管理   : http://localhost:' + PORT + '/admin.html');
      console.log(' AI 导航页  : http://localhost:' + PORT + '/frontend/index.html');
      console.log('============================================================');
    });
  })
  .catch(function (err) {
    console.error('[启动失败] ' + err.message);
    process.exit(1);
  });
