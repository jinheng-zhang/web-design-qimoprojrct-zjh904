/* ============================================================
 * 有谱么 APP 复刻 · RAG 知识库服务
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：文件上传 → 文本解析 → 分块切分 → 关键词向量化 → 入库 → Top-K 检索
 * ============================================================ */

'use strict';

const fs = require('fs');
const path = require('path');
const db = require('../config/db');

/* 上传目录 */
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

/* 切分参数：单块目标字符数与重叠字符数 */
const CHUNK_SIZE = 320;
const CHUNK_OVERLAP = 60;

/* 允许上传的扩展名 */
const ALLOWED_EXT = ['.txt', '.md', '.json', '.csv', '.pdf'];

/* ============================================================
 * 功能名称：解析上传文件
 * 作用：把不同格式的文件转成纯文本
 * 关键实现思路：txt/md/csv/json 直接按 UTF-8 读取；
 *               pdf 提取其可读文本流，其余类型报错提示
 * ============================================================ */
function parseFile(filePath, ext) {
  if (ext === '.pdf') {
    return parsePdf(filePath);
  }
  return new Promise(function (resolve, reject) {
    fs.readFile(filePath, 'utf8', function (err, content) {
      if (err) { return reject(new Error('文件读取失败：' + err.message)); }
      resolve(content.replace(/\r\n/g, '\n'));
    });
  });
}

/* ============================================================
 * 功能名称：解析 PDF 文本
 * 作用：从 PDF 二进制中提取可读的文本片段
 * 关键实现思路：抽取 BT ... ET 文本块中的字符串字面量，
 *               去掉 PDF 压缩流无法解析的情况并给出明确提示
 * ============================================================ */
function parsePdf(filePath) {
  return new Promise(function (resolve, reject) {
    fs.readFile(filePath, 'latin1', function (err, buf) {
      if (err) { return reject(new Error('文件读取失败：' + err.message)); }
      const raw = buf.toString('latin1');
      const chunks = [];
      /* 匹配 PDF 中的字符串字面量 Tj / TJ 操作数 */
      const re = /\(((?:\\.|[^()\\])*)\)\s*Tj/g;
      let m;
      while ((m = re.exec(raw)) !== null) {
        const text = m[1].replace(/\\([()\\])/g, '$1').trim();
        if (text) { chunks.push(text); }
      }
      if (!chunks.length) {
        return reject(new Error('该 PDF 未提取到文本内容（可能是扫描件或已压缩的流），请改用 TXT/MD 后重新上传'));
      }
      resolve(chunks.join('\n'));
    });
  });
}

/* ============================================================
 * 功能名称：文本切分
 * 作用：把长文本按段落与长度切成多个带重叠的片段
 * 关键实现思路：先按空行/句号分段，累积到 CHUNK_SIZE 即切一块，
 *               相邻块保留 CHUNK_OVERLAP 字符重叠，避免语义断裂
 * ============================================================ */
function splitText(text) {
  const clean = String(text || '').replace(/\n{3,}/g, '\n\n').trim();
  if (!clean) { return []; }

  const paragraphs = clean.split(/\n+/).filter(function (p) { return p.trim().length > 0; });
  const chunks = [];
  let buffer = '';

  for (let i = 0; i < paragraphs.length; i++) {
    const para = paragraphs[i].trim();
    /* 单段超长时按 CHUNK_SIZE 硬切 */
    if (para.length > CHUNK_SIZE) {
      if (buffer) { chunks.push(buffer); buffer = ''; }
      let pos = 0;
      while (pos < para.length) {
        chunks.push(para.slice(pos, pos + CHUNK_SIZE));
        pos += CHUNK_SIZE - CHUNK_OVERLAP;
      }
      continue;
    }

    if ((buffer + para).length > CHUNK_SIZE && buffer) {
      chunks.push(buffer);
      /* 保留尾部一段作为下一块的开头，实现重叠 */
      buffer = buffer.slice(Math.max(0, buffer.length - CHUNK_OVERLAP)) + '\n' + para;
    } else {
      buffer = buffer ? buffer + '\n' + para : para;
    }
  }
  if (buffer.trim()) { chunks.push(buffer); }
  return chunks;
}

/* ============================================================
 * 功能名称：抽取关键词
 * 作用：为分块生成检索用的关键词集合
 * 关键实现思路：统计中文 2-4 字词与英文单词的出现频次，
 *               取权重最高的前 12 个作为该片段的检索向量
 * ============================================================ */
function extractKeywords(text) {
  const scores = {};
  const zh = String(text || '').match(/[一-龥]{2,}/g) || [];
  const en = String(text || '').toLowerCase().match(/[a-z][a-z0-9]{1,}/g) || [];

  zh.forEach(function (seg) {
    for (let len = 2; len <= 4; len++) {
      for (let i = 0; i + len <= seg.length; i++) {
        const gram = seg.substr(i, len);
        scores[gram] = (scores[gram] || 0) + (len - 1);
      }
    }
  });
  en.forEach(function (word) {
    scores[word] = (scores[word] || 0) + 1;
  });

  return Object.keys(scores)
    .sort(function (a, b) { return scores[b] - scores[a]; })
    .slice(0, 12);
}

/* ============================================================
 * 功能名称：保存上传文件并入库
 * 作用：写入文件、创建文档记录、切分并写入分块表
 * 关键实现思路：先建文档记录（status=parsing），
 *               解析切分成功后更新为 ready，失败则标记 failed
 * ============================================================ */
async function ingest(file, remark) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (ALLOWED_EXT.indexOf(ext) === -1) {
    throw new Error('不支持的文件类型：' + ext + '，仅允许 ' + ALLOWED_EXT.join(' / '));
  }

  if (!fs.existsSync(UPLOAD_DIR)) { fs.mkdirSync(UPLOAD_DIR, { recursive: true }); }
  const storedName = 'doc_' + Date.now() + '_' + Math.floor(Math.random() * 1000) + ext;
  const target = path.join(UPLOAD_DIR, storedName);
  await fs.promises.rename(file.path, target);

  const docId = await createDocument(file.originalname, storedName, ext, file.size, remark || '');
  try {
    const text = await parseFile(target, ext);
    const chunks = splitText(text);
    for (let i = 0; i < chunks.length; i++) {
      const keywords = extractKeywords(chunks[i]);
      await insertChunk(docId, i, chunks[i], keywords.join(','));
    }
    await updateDocument(docId, { char_count: text.length, chunk_count: chunks.length, status: 'ready' });
    return { docId: docId, charCount: text.length, chunkCount: chunks.length };
  } catch (err) {
    await updateDocument(docId, { status: 'failed', remark: String(err.message).slice(0, 200) });
    throw err;
  }
}

/* ============================================================
 * 功能名称：创建文档记录
 * 作用：向 zjh_kb_document 插入一条记录
 * 关键实现思路：数据库不可用时返回内存态的伪 ID，保证功能可演示
 * ============================================================ */
async function createDocument(filename, storedName, filetype, filesize, remark) {
  if (!db.isReady()) { return -1; }
  const rows = await db.query(
    'INSERT INTO zjh_kb_document (filename, stored_name, filetype, filesize, status, remark) VALUES (?, ?, ?, ?, ?, ?)',
    [filename, storedName, filetype, filesize, 'parsing', remark]
  );
  return rows.insertId;
}

/* ============================================================
 * 功能名称：写入分块
 * 作用：向 zjh_kb_chunk 插入一条分块记录
 * ============================================================ */
async function insertChunk(docId, index, content, keywords) {
  if (!db.isReady()) { return; }
  await db.query(
    'INSERT INTO zjh_kb_chunk (doc_id, chunk_index, content, keywords, score) VALUES (?, ?, ?, ?, 0)',
    [docId, index, content, keywords]
  );
}

/* ============================================================
 * 功能名称：更新文档状态
 * 作用：回写解析结果与状态
 * ============================================================ */
async function updateDocument(docId, patch) {
  if (!db.isReady() || docId < 0) { return; }
  const fields = [];
  const params = [];
  if (patch.char_count !== undefined) { fields.push('char_count = ?'); params.push(patch.char_count); }
  if (patch.chunk_count !== undefined) { fields.push('chunk_count = ?'); params.push(patch.chunk_count); }
  if (patch.status !== undefined) { fields.push('status = ?'); params.push(patch.status); }
  if (patch.remark !== undefined) { fields.push('remark = ?'); params.push(patch.remark); }
  if (!fields.length) { return; }
  params.push(docId);
  await db.query('UPDATE zjh_kb_document SET ' + fields.join(', ') + ' WHERE id = ?', params);
}

/* ============================================================
 * 功能名称：Top-K 检索
 * 作用：按关键词命中度从分块表检索最相关的片段
 * 关键实现思路：对查询串做同样的关键词抽取，
 *               与每个分块的关键词做交集加权求和，取分数最高的 K 条
 * ============================================================ */
async function search(queryText, topK) {
  const k = Number(topK || 3);
  if (!db.isReady()) { return []; }

  const rows = await db.query(
    'SELECT c.id, c.doc_id, c.chunk_index, c.content, c.keywords, d.filename ' +
    'FROM zjh_kb_chunk c LEFT JOIN zjh_kb_document d ON d.id = c.doc_id'
  );

  const queryGrams = new Set(extractKeywords(queryText).map(function (k2) { return k2.toLowerCase(); }));
  const scored = rows.map(function (row) {
    const kws = String(row.keywords || '').split(',').filter(Boolean);
    let score = 0;
    kws.forEach(function (kw) {
      const low = kw.toLowerCase();
      if (queryGrams.has(low)) { score += 2; }
      if (queryText && queryText.toLowerCase().indexOf(low) !== -1) { score += 1; }
    });
    return {
      id: row.id,
      doc_id: row.doc_id,
      chunk_index: row.chunk_index,
      content: row.content,
      filename: row.filename || ('文档 #' + row.doc_id),
      score: score
    };
  });

  scored.sort(function (a, b) { return b.score - a.score; });

  /* 按内容去重：同一段文字可能在多个文档中出现，只保留分数最高的一条 */
  const seen = {};
  const unique = [];
  for (let i = 0; i < scored.length; i++) {
    const key = String(scored[i].content).slice(0, 120);
    if (seen[key]) { continue; }
    seen[key] = true;
    unique.push(scored[i]);
  }

  /* 分数全为 0 时退化为按文档顺序取前 K 条，保证总有可引用的上下文 */
  const picked = unique.filter(function (s) { return s.score > 0; });
  if (!picked.length) { return unique.slice(0, k); }
  return picked.slice(0, k);
}

/* ============================================================
 * 功能名称：列出文档
 * 作用：返回知识库全部文档及其分块数
 * ============================================================ */
async function listDocuments() {
  if (!db.isReady()) { return []; }
  return db.query(
    'SELECT id, filename, filetype, filesize, char_count, chunk_count, status, remark, created_at ' +
    'FROM zjh_kb_document ORDER BY id DESC'
  );
}

/* ============================================================
 * 功能名称：删除文档
 * 作用：删除文档记录、关联分块与磁盘文件
 * 关键实现思路：先查存储名，再删分块与文档，最后删除物理文件
 * ============================================================ */
async function removeDocument(docId) {
  if (!db.isReady()) { return { deleted: 0 }; }
  const rows = await db.query('SELECT stored_name FROM zjh_kb_document WHERE id = ?', [docId]);
  if (!rows.length) { return { deleted: 0 }; }
  await db.query('DELETE FROM zjh_kb_chunk WHERE doc_id = ?', [docId]);
  const res = await db.query('DELETE FROM zjh_kb_document WHERE id = ?', [docId]);
  const filePath = path.join(UPLOAD_DIR, rows[0].stored_name);
  if (fs.existsSync(filePath)) {
    try { fs.unlinkSync(filePath); } catch (e) { /* 文件已不存在则忽略 */ }
  }
  return { deleted: res.affectedRows };
}

module.exports = {
  ingest: ingest,
  search: search,
  listDocuments: listDocuments,
  removeDocument: removeDocument,
  splitText: splitText,
  extractKeywords: extractKeywords,
  parseFile: parseFile,
  UPLOAD_DIR: UPLOAD_DIR
};
