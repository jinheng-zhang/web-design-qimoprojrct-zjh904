/* ============================================================
 * 有谱么 APP 复刻 · 后台曲谱控制器（controllers 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台曲谱列表、新增、编辑、上下架、删除
 * 说明：增删改查与分页搜索齐备；幂等更新只改必要字段
 * ============================================================ */

'use strict';

const songModel = require('../models/songModel');
const response = require('../utils/response');
const helper = require('../utils/helper');

const ok = response.ok;
const fail = response.fail;
const text = helper.text;
const toInt = helper.toInt;

/* 列表：关键词 + 状态筛选 + 分页 */
async function list(req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const status = req.query.status;
    const pager = helper.pagination(req, 8);

    const result = await songModel.listAdmin(keyword, status, pager);
    ok(res, {
      list: result.rows,
      total: result.total,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(result.total / pager.pageSize))
    });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const error = songModel.validate(req.body);
    if (error) { return fail(res, 400, 4005, error); }

    const id = await songModel.create(req.body);
    ok(res, await songModel.findById(id), '曲谱已新增');
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const current = await songModel.findRowById(id);
    if (!current) { return fail(res, 404, 4041, '曲谱不存在'); }

    const error = songModel.validate(req.body);
    if (error) { return fail(res, 400, 4005, error); }

    await songModel.update(id, req.body, songModel.fromRow(current));
    ok(res, await songModel.findById(id), '曲谱已更新');
  } catch (err) { next(err); }
}

/* 上下架：只改状态，不动内容 */
async function setStatus(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const status = toInt(req.body.status, -1);
    if (status !== 0 && status !== 1) { return fail(res, 400, 4006, '状态只能是 0 或 1'); }

    const affected = await songModel.setStatus(id, status);
    if (!affected) { return fail(res, 404, 4041, '曲谱不存在'); }
    ok(res, { id: id, status: status }, status === 1 ? '曲谱已上架' : '曲谱已下架');
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const affected = await songModel.remove(id);
    if (!affected) { return fail(res, 404, 4041, '曲谱不存在'); }
    ok(res, { id: id }, '曲谱已删除');
  } catch (err) { next(err); }
}

module.exports = {
  list: list,
  create: create,
  update: update,
  setStatus: setStatus,
  remove: remove
};
