/* ============================================================
 * 有谱么 APP 复刻 · 知识库接口路由
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：提供文件上传、列表、删除与检索测试接口
 * ============================================================ */

'use strict';

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

const rag = require('../services/rag');

/* Multer 配置：内存/磁盘存储，单文件上限 5MB */
const upload = multer({
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      const dir = path.join(__dirname, '..', 'uploads');
      require('fs').mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      cb(null, 'tmp_' + Date.now() + '_' + Math.floor(Math.random() * 1000) + ext);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 }
});

/* ============================================================
 * 功能名称：上传知识库文件
 * 作用：接收 multipart 文件，解析切分后写入数据库
 * 关键实现思路：multer 拦截文件 → rag.ingest 处理 → 返回文档与分块数
 * ============================================================ */
router.post('/upload', upload.single('file'), async function (req, res) {
  if (!req.file) {
    return res.json({ code: 4001, msg: '未收到文件，请选择要上传的 TXT / MD / PDF 文件', data: null });
  }
  try {
    const result = await rag.ingest(req.file, req.body.remark || '');
    res.json({
      code: 0,
      msg: 'ok',
      data: {
        id: result.docId,
        filename: req.file.originalname,
        charCount: result.charCount,
        chunkCount: result.chunkCount,
        fileSize: req.file.size
      }
    });
  } catch (err) {
    console.error('[知识库上传失败] ' + err.message);
    res.json({ code: 5000, msg: '上传失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：列出知识库文档
 * 作用：返回全部文档及解析状态
 * ============================================================ */
router.get('/documents', async function (req, res) {
  try {
    const list = await rag.listDocuments();
    res.json({ code: 0, msg: 'ok', data: { list: list, total: list.length } });
  } catch (err) {
    res.json({ code: 5000, msg: '查询失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：删除知识库文档
 * 作用：删除文档、分块与磁盘文件
 * ============================================================ */
router.delete('/documents/:id', async function (req, res) {
  try {
    const result = await rag.removeDocument(Number(req.params.id));
    res.json({ code: 0, msg: 'ok', data: result });
  } catch (err) {
    res.json({ code: 5000, msg: '删除失败：' + err.message, data: null });
  }
});

/* ============================================================
 * 功能名称：检索测试
 * 作用：不调用模型，仅返回检索命中的片段，便于单独验证切分效果
 * 关键实现思路：直接调用 rag.search 并回传分数
 * ============================================================ */
router.post('/search', async function (req, res) {
  const body = req.body || {};
  const q = String(body.query || '').trim();
  if (!q) {
    return res.json({ code: 4001, msg: '检索词不能为空', data: null });
  }
  try {
    const chunks = await rag.search(q, Number(body.topK || 5));
    res.json({
      code: 0,
      msg: 'ok',
      data: {
        query: q,
        list: chunks.map(function (c, i) {
          return {
            index: i + 1,
            filename: c.filename,
            chunkIndex: c.chunk_index,
            content: c.content,
            score: c.score
          };
        })
      }
    });
  } catch (err) {
    res.json({ code: 5000, msg: '检索失败：' + err.message, data: null });
  }
});

module.exports = router;
