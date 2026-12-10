/* ============================================================
 * 有谱么 APP 复刻 · 后台谱豆流水控制器（controllers 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：流水列表与搜索、补发、修改、删除
 * 说明：补发时可用 userId，也可用账号或昵称定位用户
 * ============================================================ */

'use strict';

const beanModel = require('../models/beanModel');
const userModel = require('../models/userModel');
const response = require('../utils/response');
const helper = require('../utils/helper');

const ok = response.ok;
const fail = response.fail;
const text = helper.text;
const toInt = helper.toInt;

async function list(req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const pager = helper.pagination(req, 8);

    const result = await beanModel.listAdmin(keyword, pager);
    ok(res, {
      list: result.rows,
      total: result.total,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(result.total / pager.pageSize))
    });
  } catch (err) { next(err); }
}

/* 新增：数量必须为非 0 整数，正数为收入、负数为支出 */
async function create(req, res, next) {
  try {
    const action = text(req.body.action, 80);
    if (!action) { return fail(res, 400, 4005, '流水动作不能为空'); }

    const amount = toInt(req.body.amount, NaN);
    if (!Number.isFinite(amount) || amount === 0) {
      return fail(res, 400, 4006, '谱豆数量需为非 0 整数');
    }

    let userId = toInt(req.body.userId, 0);
    if (!userId) {
      const account = text(req.body.account, 60);
      if (!account) { return fail(res, 400, 4005, '请指定用户（userId 或账号）'); }

      const user = await userModel.findByAccountOrNickname(account);
      if (!user) { return fail(res, 404, 4042, '用户不存在'); }
      userId = user.id;
    }

    const id = await beanModel.create(
      userId, action, amount, text(req.body.status, 20) || '已完成'
    );
    ok(res, { id: id, userId: userId, amount: amount }, '流水已新增');
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    if (!(await beanModel.exists(id))) { return fail(res, 404, 4044, '流水不存在'); }

    const fields = {};
    if (req.body.action !== undefined) {
      const action = text(req.body.action, 80);
      if (!action) { return fail(res, 400, 4005, '流水动作不能为空'); }
      fields.action = action;
    }
    if (req.body.amount !== undefined) {
      const amount = toInt(req.body.amount, NaN);
      if (!Number.isFinite(amount) || amount === 0) {
        return fail(res, 400, 4006, '谱豆数量需为非 0 整数');
      }
      fields.amount = amount;
    }
    if (req.body.status !== undefined) { fields.status = text(req.body.status, 20); }
    if (!Object.keys(fields).length) { return fail(res, 400, 4010, '没有需要更新的字段'); }

    await beanModel.updateFields(id, fields);
    ok(res, { id: id }, '流水已更新');
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const affected = await beanModel.remove(id);
    if (!affected) { return fail(res, 404, 4044, '流水不存在'); }
    ok(res, { id: id }, '流水已删除');
  } catch (err) { next(err); }
}

module.exports = {
  list: list,
  create: create,
  update: update,
  remove: remove
};
