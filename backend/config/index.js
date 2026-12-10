/* ============================================================
 * 有谱么 APP 复刻 · 全局配置（config 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：集中管理端口、目录与静态资源路径，避免各模块重复拼路径
 * 说明：本层只做「读环境变量 + 算路径」，不含任何业务逻辑
 * ============================================================ */

'use strict';

const path = require('path');

/* backend/ 与项目根目录：所有相对路径都从这两个常量推导 */
const BACKEND_DIR = path.join(__dirname, '..');
const PROJECT_DIR = path.join(BACKEND_DIR, '..');

module.exports = {
  /* 监听端口：学号后三位 904 */
  PORT: Number(process.env.PORT || 8904),

  BACKEND_DIR: BACKEND_DIR,
  PROJECT_DIR: PROJECT_DIR,

  /* 静态页面根目录：全部页面、样式、脚本、图片、静态数据都在这里 */
  FRONTEND_DIR: path.join(PROJECT_DIR, 'frontend'),

  /* 知识库上传文件的落盘目录 */
  UPLOAD_DIR: path.join(BACKEND_DIR, 'uploads'),

  /* 建表与迁移脚本所在目录 */
  SCRIPT_DIR: path.join(BACKEND_DIR, 'scripts')
};
