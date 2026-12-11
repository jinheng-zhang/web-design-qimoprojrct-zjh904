/* ============================================================
 * 有谱么 APP 复刻 · 通用小工具（utils 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：文本清洗、整数兜底、分页换算、账号脱敏
 * 说明：把原先散落在业务路由里的 6 个小函数收敛到一处，接口层不再重复实现
 * ============================================================ */

'use strict';

/* 去掉首尾空白并按上限截断，避免超长字段写库 */
function text(value, max) {
  return String(value === undefined || value === null ? '' : value).trim().slice(0, max || 200);
}

/* 取整数，非法值回落到默认值 */
function toInt(value, fallback) {
  const num = parseInt(value, 10);
  return Number.isFinite(num) ? num : fallback;
}

/* 统一分页参数：页码从 1 开始，单页最多 50 条 */
function pagination(req, defaultSize) {
  const page = Math.max(1, toInt(req.query.page, 1));
  const pageSize = Math.min(50, Math.max(1, toInt(req.query.pageSize, defaultSize || 10)));
  return { page: page, pageSize: pageSize, offset: (page - 1) * pageSize };
}

/* 账号格式判断：手机号 / 邮箱 / 3–60 位字母数字（含 _ - .）的短账号 */
function isAccount(value) {
  return /^1[3-9]\d{9}$/.test(value) ||
    /^[\w.-]+@[\w.-]+\.\w+$/.test(value) ||
    /^[A-Za-z0-9_.-]{3,60}$/.test(value);
}

/* 账号脱敏：158****9056、ab***@qq.com */
function maskAccount(account) {
  const value = String(account || '');
  if (/^1[3-9]\d{9}$/.test(value)) { return value.slice(0, 3) + '****' + value.slice(-4); }
  const at = value.indexOf('@');
  if (at > 0) { return value.slice(0, Math.min(2, at)) + '***' + value.slice(at); }
  return value;
}

module.exports = {
  text: text,
  toInt: toInt,
  pagination: pagination,
  isAccount: isAccount,
  maskAccount: maskAccount
};
