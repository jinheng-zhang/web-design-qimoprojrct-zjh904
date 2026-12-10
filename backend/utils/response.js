/* ============================================================
 * 有谱么 APP 复刻 · 统一响应工具（utils 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：成功 / 失败两种响应的统一出口
 * 说明：指导书表 2 约定字段为 message；同时保留 msg 兼容既有前端代码
 * ============================================================ */

'use strict';

/* 成功：{ code: 0, message, msg, data } */
function ok(res, data, message) {
  const text = message || 'ok';
  res.json({ code: 0, message: text, msg: text, data: data === undefined ? null : data });
}

/* 失败：HTTP 状态码 + 业务错误码 + 可读文案 */
function fail(res, status, code, message) {
  res.status(status).json({ code: code, message: message, msg: message, data: null });
}

module.exports = { ok: ok, fail: fail };
