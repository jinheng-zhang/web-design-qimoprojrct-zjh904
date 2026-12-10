/* ============================================================
 * 有谱么 APP 复刻 · 后台统计控制器（controllers 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：仪表盘统计卡片与三个图表的数据出口
 * 说明：聚合逻辑在 models/statsModel，控制器只负责把结果按统一格式返回
 * ============================================================ */

'use strict';

const statsModel = require('../models/statsModel');
const response = require('../utils/response');

const ok = response.ok;

async function overview(req, res, next) {
  try {
    ok(res, await statsModel.overview());
  } catch (err) { next(err); }
}

module.exports = { overview: overview };
