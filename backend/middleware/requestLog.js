/* ============================================================
 * 有谱么 APP 复刻 · 请求日志中间件（middleware 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：打印每次请求的方法、路径、状态码与耗时
 * 说明：响应结束时触发，便于取证与排查慢接口
 * ============================================================ */

'use strict';

function requestLog(req, res, next) {
  const start = Date.now();
  res.on('finish', function () {
    console.log('[请求] ' + req.method + ' ' + req.originalUrl +
      ' → ' + res.statusCode + ' (' + (Date.now() - start) + 'ms)');
  });
  next();
}

module.exports = requestLog;
