/* ============================================================
 * 有谱么 APP 复刻 · 字段迁移清单
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 说明：schema.sql 只负责建表，早期已存在的表需单独补字段。
 *       启动时（db/index.js）与初始化时（db/init-db.js）共用本清单，
 *       重复执行产生的 1060（字段已存在）错误由调用方忽略。
 * ============================================================ */

'use strict';

module.exports = [
  'ALTER TABLE zjh_post ADD COLUMN payload JSON NULL COMMENT "完整动态对象（含评论列表）"',
  'ALTER TABLE zjh_user ADD COLUMN location VARCHAR(60) NOT NULL DEFAULT "地球" COMMENT "所在地"',
  'ALTER TABLE zjh_user ADD COLUMN gender VARCHAR(10) NOT NULL DEFAULT "保密" COMMENT "性别"',
  'ALTER TABLE zjh_user ADD COLUMN bio VARCHAR(200) NOT NULL DEFAULT "" COMMENT "个人简介"',
  'ALTER TABLE zjh_user ADD COLUMN wechat_openid VARCHAR(80) NOT NULL DEFAULT "" COMMENT "微信 openid"',
  'ALTER TABLE zjh_user ADD COLUMN last_login_at DATETIME NULL COMMENT "最近登录时间"'
];
