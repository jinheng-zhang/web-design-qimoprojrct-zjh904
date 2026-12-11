/* ============================================================
 * 有谱么 APP 复刻 · 数据库连接配置（config 层）
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-10
 * 说明：使用 mysql2 连接池，凭据一律从 .env 读取，禁止硬编码
 * ============================================================ */

'use strict';

const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');

let pool = null;
let ready = false;

/* ============================================================
 * 功能名称：读取数据库配置
 * 作用：从环境变量取出主机、端口、账号、密码与库名
 * 关键实现思路：只读 process.env，密码绝不落到日志或代码里
 * ============================================================ */
function getConfig() {
  return {
    DB_HOST: process.env.DB_HOST || '127.0.0.1',
    DB_PORT: Number(process.env.DB_PORT || 3306),
    DB_USER: process.env.DB_USER || 'root',
    DB_PASSWORD: process.env.DB_PASSWORD || '',
    DB_NAME: process.env.DB_NAME || 'youpume_llm'
  };
}

/* ============================================================
 * 功能名称：建立连接池
 * 作用：创建可复用连接，避免每条 SQL 重建 TCP 连接
 * 关键实现思路：waitForConnections 开启，连接数上限 10
 * ============================================================ */
function getPool() {
  if (!pool) {
    const cfg = getConfig();
    pool = mysql.createPool({
      host: cfg.DB_HOST,
      port: cfg.DB_PORT,
      user: cfg.DB_USER,
      password: cfg.DB_PASSWORD,
      database: cfg.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: 'utf8mb4',
      dateStrings: true,
      /* MySQL 8 默认 caching_sha2_password；本地非 TLS 连接需允许索取 RSA 公钥 */
      allowPublicKeyRetrieval: true
    });
  }
  return pool;
}

/* ============================================================
 * 功能名称：执行 SQL
 * 作用：统一的查询入口，参数化查询防 SQL 注入
 * 关键实现思路：使用 ? 占位符，params 以数组或对象传入
 * ============================================================ */
async function query(sql, params) {
  const conn = await getPool().getConnection();
  try {
    const [rows] = await conn.query(sql, params);
    return rows;
  } finally {
    conn.release();
  }
}

/* ============================================================
 * 功能名称：初始化数据库
 * 作用：探测连接可用性，失败时降级为「不持久化」而非崩溃
 * 关键实现思路：先 SELECT 1 探测；成功则确保目标库存在并建表
 * ============================================================ */
async function init() {
  try {
    await getPool().query('SELECT 1');
    ready = true;
    await ensureSchema();
    return true;
  } catch (err) {
    ready = false;
    console.warn('[数据库] 连接失败：' + err.message);
    console.warn('[数据库] 服务继续启动，但会话与知识库不会写入 MySQL。');
    return false;
  }
}

/* ============================================================
 * 功能名称：确保表结构存在
 * 作用：按 scripts/schema.sql 中的建表语句逐条执行
 * 关键实现思路：按分号切分语句并逐条 await，兼容多语句 SQL 文件
 * ============================================================ */
async function ensureSchema() {
  const sqlPath = path.join(__dirname, '..', 'scripts', 'schema.sql');
  if (!fs.existsSync(sqlPath)) { return; }
  const raw = fs.readFileSync(sqlPath, 'utf8');
  const statements = splitSqlStatements(raw);

  /* 启动时只执行建表语句（幂等），测试数据由 npm run init-db 导入，
     避免每次重启都插入一遍导致唯一键冲突 */
  const schemaOnly = statements.filter(function (stmt) {
    return /^CREATE\s+(DATABASE|TABLE)/i.test(stmt);
  });

  for (const stmt of schemaOnly) {
    try {
      await query(stmt);
    } catch (err) {
      console.warn('[数据库] 执行语句失败（已忽略）：' + err.message);
    }
  }
  await ensureColumns();
  /* 统计表数时排除 CREATE DATABASE，否则会虚报一张（14 表误报 15 表） */
  const tableCount = schemaOnly.filter(function (stmt) {
    return /^CREATE\s+TABLE/i.test(stmt);
  }).length;
  console.log('[数据库] 表结构检查完成，共 ' + tableCount + ' 张表');
}

/* ============================================================
 * 功能名称：轻量字段迁移
 * 作用：为早期已建好的表补充后加字段，避免必须重跑初始化
 * 关键实现思路：执行 ALTER TABLE，重复字段错误（1060）直接忽略
 * ============================================================ */
async function ensureColumns() {
  const migrations = require('../scripts/migrations');
  for (const sql of migrations) {
    try {
      await query(sql);
      console.log('[数据库] 已补充字段：' + sql.slice(0, 48) + '…');
    } catch (err) {
      if (err && err.errno !== 1060) {
        console.warn('[数据库] 字段迁移跳过：' + err.message);
      }
    }
  }
}

/* ============================================================
 * 功能名称：切分 SQL 文件为独立语句
 * 作用：把 schema.sql 拆成可逐条执行的语句数组
 * 关键实现思路：按行扫描，跳过以 -- 开头的注释行，
 *               以「行尾是分号」作为一条语句的结束标志。
 *               相比正则按分号切分，这种方式不会被
 *               INSERT 值中的分号或中文注释误伤。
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

/* ============================================================
 * 功能名称：判断数据库是否可用
 * ============================================================ */
function isReady() {
  return ready;
}

module.exports = {
  query: query,
  init: init,
  isReady: isReady,
  getConfig: getConfig
};
