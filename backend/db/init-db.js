/* ============================================================
 * 有谱么 APP 复刻 · 数据库一键初始化脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-10
 * 说明：执行 npm run init-db 即可建库、建表并导入测试数据
 *       凭据从 backend/.env 读取，不会出现在命令行历史里
 * ============================================================ */

'use strict';

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const cfg = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'youpume_llm'
};

/* ============================================================
 * 功能名称：切分 SQL 文件为独立语句
 * 作用：把 schema.sql 拆成可逐条执行的语句数组
 * 关键实现思路：按行扫描，跳过以 -- 开头的注释行，
 *               以「行尾是分号」作为一条语句的结束标志
 * ============================================================ */
function splitSqlStatements(raw) {
  const lines = raw.split(/\r?\n/);
  const buffer = [];
  const statements = [];

  lines.forEach(function (line) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.indexOf('--') === 0) { return; }
    buffer.push(line);
    if (trimmed.slice(-1) === ';') {
      statements.push(buffer.join('\n').trim());
      buffer.length = 0;
    }
  });
  if (buffer.join('').trim()) { statements.push(buffer.join('\n').trim()); }
  return statements;
}

async function main() {
  console.log('============================================================');
  console.log(' 有谱么 · LLM 数据库初始化');
  console.log(' 目标数据库 : ' + cfg.database);
  console.log(' 连接地址   : ' + cfg.host + ':' + cfg.port);
  console.log('============================================================');

  /* 第一步：不指定库名连接，确保目标库存在 */
  const root = await mysql.createConnection({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: true
  });

  try {
    await root.query(
      'CREATE DATABASE IF NOT EXISTS `' + cfg.database + '` ' +
      'DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci'
    );
    console.log('[1/3] 数据库 ' + cfg.database + ' 就绪');
  } finally {
    await root.end();
  }

  /* 第二步：连接到目标库 */
  const conn = await mysql.createConnection({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: true
  });

  try {
    /* 第三步：逐条执行 schema.sql */
    const sqlPath = path.join(__dirname, 'schema.sql');
    const statements = splitSqlStatements(fs.readFileSync(sqlPath, 'utf8'));
    let ok = 0;
    let fail = 0;

    for (const stmt of statements) {
      try {
        await conn.query(stmt);
        ok += 1;
      } catch (err) {
        fail += 1;
        console.warn('  跳过一条（可能已存在）：' + err.message.slice(0, 80));
      }
    }
    console.log('[2/4] 表结构执行完成：成功 ' + ok + ' 条，失败 ' + fail + ' 条');

    /* 第二步补充：为早期已存在的表补后加字段（重复执行会报 1060，忽略即可） */
    let migrated = 0;
    for (const sql of require('./migrations')) {
      try {
        await conn.query(sql);
        migrated += 1;
      } catch (err) {
        if (err && err.errno !== 1060) {
          console.warn('  字段迁移跳过：' + err.message.slice(0, 80));
        }
      }
    }
    if (migrated) { console.log('  补充新字段 ' + migrated + ' 个'); }

    /* 第三步：重置并导入业务数据（曲谱、用户、动态、谱豆、内容块） */
    const summary = await require('./seed-catalog').seed({ force: true });
    console.log('[3/4] 业务数据导入：曲谱 ' + summary.songs + ' / 用户 ' + summary.users +
      ' / 动态 ' + summary.posts + ' / 谱豆 ' + summary.beans + ' / 内容块 ' + summary.blocks);

    /* 第四步：校验各表数据条数 */
    const tables = [
      'zjh_ai_session', 'zjh_ai_message', 'zjh_kb_document',
      'zjh_kb_chunk', 'zjh_review_result', 'zjh_ai_platform',
      'zjh_song', 'zjh_user', 'zjh_auth_token', 'zjh_post',
      'zjh_favorite', 'zjh_bean_log', 'zjh_content_block', 'zjh_verify_code'
    ];
    const counts = [];
    for (const t of tables) {
      const [rows] = await conn.query('SELECT COUNT(*) AS cnt FROM `' + t + '`');
      counts.push({ table: t, count: rows[0].cnt });
    }
    console.log('[4/4] 数据校验：');
    counts.forEach(function (c) {
      console.log('       ' + c.table.padEnd(22) + c.count + ' 条');
    });
    console.log('============================================================');
    console.log(' 初始化完成，现在可以执行 npm start 启动后端服务');
    console.log('============================================================');
  } finally {
    await conn.end();
  }
}

main().catch(function (err) {
  console.error('');
  console.error('[初始化失败] ' + err.message);
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('  → 请检查 backend/.env 中的 DB_USER 与 DB_PASSWORD');
  }
  if (err.code === 'ECONNREFUSED') {
    console.error('  → MySQL 服务未启动，请先启动 MySQL 8.0');
  }
  process.exit(1);
});
