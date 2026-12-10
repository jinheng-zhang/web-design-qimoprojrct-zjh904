/* ============================================================
 * 有谱么 APP 复刻 · 后台社区控制器（controllers 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台动态列表、新增、编辑、隐藏/置顶开关、删除
 * 说明：PATCH 只做状态开关，PUT 可改正文与计数，两者分工明确
 * ============================================================ */

'use strict';

const postModel = require('../models/postModel');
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

    const result = await postModel.listAdmin(keyword, pager);
    ok(res, {
      list: result.rows,
      total: result.total,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(result.total / pager.pageSize))
    });
  } catch (err) { next(err); }
}

/* 新增：正文必填，作者缺省取当前管理员昵称 */
async function create(req, res, next) {
  try {
    const content = text(req.body.content, 600);
    if (!content) { return fail(res, 400, 4005, '动态正文不能为空'); }

    const row = await postModel.create({
      userName: text(req.body.userName, 60) || (req.user && req.user.nickname) || '后台运营',
      avatar: text(req.body.avatar, 200) || 'assets/images/avatar-2.svg',
      topic: text(req.body.topic, 40) || '推荐',
      content: content,
      likes: Math.max(0, toInt(req.body.likes, 0)),
      comments: Math.max(0, toInt(req.body.comments, 0)),
      status: toInt(req.body.status, 1) === 0 ? 0 : 1,
      pinned: toInt(req.body.pinned, 0) === 1 ? 1 : 0
    });

    ok(res, {
      id: row.id, userName: row.user_name, topic: row.topic,
      content: row.content, createdAt: row.created_at
    }, '动态已新增');
  } catch (err) { next(err); }
}

/* 隐藏 / 显示 / 置顶 / 取消置顶：只改两个开关 */
async function patch(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const fields = {};

    if (req.body.status !== undefined) {
      const status = toInt(req.body.status, -1);
      if (status !== 0 && status !== 1) { return fail(res, 400, 4008, '状态只能是 0 或 1'); }
      fields.status = status;
    }
    if (req.body.pinned !== undefined) {
      const pinned = toInt(req.body.pinned, -1);
      if (pinned !== 0 && pinned !== 1) { return fail(res, 400, 4009, '置顶标记只能是 0 或 1'); }
      fields.pinned = pinned;
    }
    if (!Object.keys(fields).length) { return fail(res, 400, 4010, '没有需要更新的字段'); }

    const affected = await postModel.updateFields(id, fields);
    if (!affected) { return fail(res, 404, 4043, '动态不存在'); }
    ok(res, { id: id }, '动态已更新');
  } catch (err) { next(err); }
}

/* 编辑：正文 / 话题 / 作者 / 点赞数与状态，可同时改置顶 */
async function update(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    if (!(await postModel.exists(id))) { return fail(res, 404, 4043, '动态不存在'); }

    const fields = {};
    if (req.body.content !== undefined) {
      const content = text(req.body.content, 600);
      if (!content) { return fail(res, 400, 4005, '动态正文不能为空'); }
      fields.content = content;
    }
    if (req.body.topic !== undefined) { fields.topic = text(req.body.topic, 40); }
    if (req.body.userName !== undefined) { fields.user_name = text(req.body.userName, 60); }
    if (req.body.likes !== undefined) { fields.likes = Math.max(0, toInt(req.body.likes, 0)); }
    if (req.body.comments !== undefined) { fields.comments = Math.max(0, toInt(req.body.comments, 0)); }

    if (req.body.status !== undefined) {
      const status = toInt(req.body.status, -1);
      if (status !== 0 && status !== 1) { return fail(res, 400, 4008, '状态只能是 0 或 1'); }
      fields.status = status;
    }
    if (req.body.pinned !== undefined) {
      const pinned = toInt(req.body.pinned, -1);
      if (pinned !== 0 && pinned !== 1) { return fail(res, 400, 4009, '置顶标记只能是 0 或 1'); }
      fields.pinned = pinned;
    }
    if (!Object.keys(fields).length) { return fail(res, 400, 4010, '没有需要更新的字段'); }

    await postModel.updateFields(id, fields);
    ok(res, { id: id }, '动态已更新');
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const affected = await postModel.remove(id);
    if (!affected) { return fail(res, 404, 4043, '动态不存在'); }
    ok(res, { id: id }, '动态已删除');
  } catch (err) { next(err); }
}

module.exports = {
  list: list,
  create: create,
  patch: patch,
  update: update,
  remove: remove
};
