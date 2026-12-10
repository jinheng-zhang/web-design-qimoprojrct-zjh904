/* ============================================================
 * 有谱么 APP 复刻 · 数据库导出脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：把当前库导出为可直接执行的 .sql（建表语句 + 全部测试数据）
 * 用法：node db/export-sql.js [输出路径]
 *       默认输出到项目上一级目录：24001010904-张敬恒.sql
 * 说明：导出顺序按外键依赖排列，含 DROP TABLE IF EXISTS，可反复重建
 * ============================================================ */

'use strict';

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

/* 导出顺序：被引用的表在前，避免恢复时数据依赖错位 */
const TABLES = [
  'zjh_user',
  'zjh_song',
  'zjh_content_block',
  'zjh_post',
  'zjh_bean_log',
  'zjh_favorite',
  'zjh_auth_token',
  'zjh_verify_code',
  'zjh_ai_session',
  'zjh_ai_message',
  'zjh_kb_document',
  'zjh_kb_chunk',
  'zjh_review_result',
  'zjh_ai_platform'
];

function cfg() {
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'youpume_llm',
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: true
  };
}

/* 值转义：NULL / 数字 / JSON 对象 / 字符串，字符串统一转义引号与反斜杠 */
function sqlValue(value) {
  if (value === null || value === undefined) { return 'NULL'; }
  if (typeof value === 'number') { return String(value); }
  if (typeof value === 'object' && !(value instanceof Date)) {
    /* JSON 列在驱动里已被解析成对象，必须还原成 JSON 文本再写入 */
    return sqlValue(JSON.stringify(value));
  }
  if (value instanceof Date) { return "'" + value.toISOString().slice(0, 19).replace('T', ' ') + "'"; }
  const text = String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');
  return "'" + text + "'";
}

async function main() {
  const target = process.argv[2]
    || path.join(__dirname, '..', '..', '..', '24001010904-张敬恒.sql');
  const conn = await mysql.createConnection(cfg());
  const lines = [];

  lines.push('-- ============================================================');
  lines.push('-- 有谱么 APP 一比一复刻 · 数据库导出');
  lines.push('-- 姓名：张敬恒   学号：24001010904   课程：高级网页设计 I');
  lines.push('-- 导出时间：' + new Date().toISOString().slice(0, 19).replace('T', ' '));
  lines.push('-- 说明：先执行 database.md 中的建库语句，再执行本文件即可完整重建');
  lines.push('-- ============================================================');
  lines.push('');
  lines.push('SET NAMES utf8mb4;');
  lines.push('SET FOREIGN_KEY_CHECKS = 0;');
  lines.push('');

  let tableCount = 0;
  let rowCount = 0;

  for (const table of TABLES) {
    let createRows;
    try {
      const [rows] = await conn.query('SHOW CREATE TABLE `' + table + '`');
      createRows = rows;
    } catch (err) {
      lines.push('-- 跳过不存在的表：' + table);
      lines.push('');
      continue;
    }

    tableCount += 1;
    const ddl = createRows[0]['Create Table'];
    lines.push('-- ------------------------------------------------------------');
    lines.push('-- 表 ' + table);
    lines.push('-- ------------------------------------------------------------');
    lines.push('DROP TABLE IF EXISTS `' + table + '`;');
    lines.push(ddl + ';');
    lines.push('');

    const [data] = await conn.query('SELECT * FROM `' + table + '`');
    if (!data.length) {
      lines.push('-- ' + table + '：暂无数据');
      lines.push('');
      continue;
    }

    const columns = Object.keys(data[0]);
    const colSql = columns.map(function (c) { return '`' + c + '`'; }).join(', ');
    data.forEach(function (row) {
      const values = columns.map(function (c) { return sqlValue(row[c]); }).join(', ');
      lines.push('INSERT INTO `' + table + '` (' + colSql + ') VALUES (' + values + ');');
    });
    rowCount += data.length;
    lines.push('');
  }

  lines.push('SET FOREIGN_KEY_CHECKS = 1;');
  lines.push('');
  lines.push('-- 导出完成：' + tableCount + ' 张表，' + rowCount + ' 行数据');
  lines.push('');

  fs.writeFileSync(target, lines.join('\n'), 'utf8');
  await conn.end();

  console.log('[导出] 表 ' + tableCount + ' 张，数据 ' + rowCount + ' 行');
  console.log('[导出] 文件：' + target);
}

main().catch(function (err) {
  console.error('[导出失败]', err.message);
  process.exit(1);
});
