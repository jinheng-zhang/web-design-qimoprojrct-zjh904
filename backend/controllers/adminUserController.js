/* ============================================================
 * 有谱么 APP 复刻 · 后台用户控制器（controllers 层）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台用户列表、新增、编辑、启用/禁用、删除
 * 说明：账号唯一、密码 scrypt 加盐、禁用即清令牌，管理员账号不受影响
 * ============================================================ */

'use strict';

const auth = require('../services/auth');
const userModel = require('../models/userModel');
const tokenModel = require('../models/tokenModel');
const response = require('../utils/response');
const helper = require('../utils/helper');

const ok = response.ok;
const fail = response.fail;
const text = helper.text;
const toInt = helper.toInt;

/* 列表：按累计练琴时长倒序，支持关键词与分页 */
async function list(req, res, next) {
  try {
    const keyword = text(req.query.keyword, 60);
    const pager = helper.pagination(req, 8);

    const result = await userModel.listAdmin(keyword, pager);
    ok(res, {
      list: result.rows,
      total: result.total,
      page: pager.page,
      pageSize: pager.pageSize,
      totalPages: Math.max(1, Math.ceil(result.total / pager.pageSize))
    });
  } catch (err) { next(err); }
}

/* 新增：账号唯一，密码留空用默认值 */
async function create(req, res, next) {
  try {
    const account = text(req.body.account, 60);
    if (!/^[0-9A-Za-z_@.\-]{4,60}$/.test(account)) {
      return fail(res, 400, 4005, '账号需为 4–60 位字母、数字或 _ - @ . 组合');
    }

    const nickname = text(req.body.nickname, 60);
    if (!nickname) { return fail(res, 400, 4005, '昵称不能为空'); }

    const password = text(req.body.password, 32) || 'zjh123456';
    if (password.length < 6) { return fail(res, 400, 4006, '密码至少 6 位'); }

    if (await userModel.findByAccount(account)) { return fail(res, 409, 4090, '该账号已存在'); }

    const id = await userModel.create({
      account: account,
      password_hash: auth.hashPassword(password),
      nickname: nickname,
      avatar: text(req.body.avatar, 200) || 'assets/images/avatar-6.svg',
      instrument: text(req.body.instrument, 40) || '木吉他',
      minutes: Math.max(0, toInt(req.body.minutes, 0)),
      location: text(req.body.location, 60) || '地球',
      gender: text(req.body.gender, 10) || '保密',
      bio: text(req.body.bio, 200),
      role: 'user',
      status: toInt(req.body.status, 1) === 0 ? 0 : 1
    });

    ok(res, { id: id, account: account, nickname: nickname }, '用户已新增');
  } catch (err) { next(err); }
}

/* 编辑：只更新传入的字段，密码留空表示不修改 */
async function update(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    if (!(await userModel.findById(id))) { return fail(res, 404, 4042, '用户不存在'); }
    if (req.body.nickname !== undefined && !text(req.body.nickname, 60)) {
      return fail(res, 400, 4005, '昵称不能为空');
    }

    const fields = {};
    [['nickname', 60], ['avatar', 200], ['instrument', 40], ['location', 60], ['gender', 10], ['bio', 200]]
      .forEach(function (pair) {
        if (req.body[pair[0]] !== undefined) { fields[pair[0]] = text(req.body[pair[0]], pair[1]); }
      });

    if (req.body.minutes !== undefined) {
      fields.minutes = Math.max(0, toInt(req.body.minutes, 0));
    }

    let disable = false;
    if (req.body.status !== undefined) {
      const status = toInt(req.body.status, -1);
      if (status !== 0 && status !== 1) { return fail(res, 400, 4007, '状态只能是 0 或 1'); }
      fields.status = status;
      disable = status === 0;
    }

    if (req.body.password) {
      const password = text(req.body.password, 32);
      if (password.length < 6) { return fail(res, 400, 4006, '密码至少 6 位'); }
      fields.password_hash = auth.hashPassword(password);
    }

    if (!Object.keys(fields).length) { return fail(res, 400, 4010, '没有需要更新的字段'); }

    const affected = await userModel.updateFields(id, fields, 'user');
    if (!affected) { return fail(res, 404, 4042, '用户不存在'); }
    if (disable) { await tokenModel.removeByUser(id); }

    ok(res, { id: id }, '用户已更新');
  } catch (err) { next(err); }
}

/* 启用 / 禁用：禁用后该账号令牌立即失效 */
async function setStatus(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const status = toInt(req.body.status, -1);
    if (status !== 0 && status !== 1) { return fail(res, 400, 4007, '状态只能是 0 或 1'); }

    const affected = await userModel.setStatus(id, status);
    if (!affected) { return fail(res, 404, 4042, '用户不存在'); }
    if (status === 0) { await tokenModel.removeByUser(id); }

    ok(res, { id: id, status: status }, status === 1 ? '账号已启用' : '账号已禁用');
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const id = toInt(req.params.id, 0);
    const affected = await userModel.remove(id);
    if (!affected) { return fail(res, 404, 4042, '用户不存在'); }
    await tokenModel.removeByUser(id);
    ok(res, { id: id }, '用户已删除');
  } catch (err) { next(err); }
}

module.exports = {
  list: list,
  create: create,
  update: update,
  setStatus: setStatus,
  remove: remove
};
