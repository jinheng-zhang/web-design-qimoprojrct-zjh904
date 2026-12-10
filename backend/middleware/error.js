/* ============================================================
 * 有谱么 APP 复刻 · 异常处理中间件（middleware 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：404 兜底与全局错误捕获，保持统一响应格式
 * 说明：错误信息同时写 message 与 msg，前端任一取值方式都能读到
 * ============================================================ */

'use strict';

/* 未匹配到任何接口 */
function notFound(req, res) {
  const message = '接口不存在：' + req.originalUrl;
  res.status(404).json({ code: 4040, message: message, msg: message, data: null });
}

/* 全局错误：打印堆栈，返回可读文案，不把内部细节透给前端 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[错误] ' + (err && err.stack ? err.stack : err));
  const message = '服务器内部错误：' + (err && err.message ? err.message : '未知错误');
  res.status(500).json({ code: 5000, message: message, msg: message, data: null });
}

module.exports = { notFound: notFound, errorHandler: errorHandler };
