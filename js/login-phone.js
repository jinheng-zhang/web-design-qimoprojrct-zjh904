/* ============================================================
 * 有谱么 APP 一比一复刻 · 手机、邮箱登录脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：账号格式校验、下一步按钮启用、调用 /api/auth/exists 判断
 *       账号是否存在，据此跳转「创建账号」或「验证码登录」
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;
  var $ = yoopu.$;

  if (yoopu.auth.isLogged() && location.search.indexOf('force=1') === -1) {
    location.replace(yoopu.auth.isAdmin() ? 'admin.html' : 'index.html');
    return;
  }

  var input = $('#zhangjingheng_account');
  var next = $('#zhangjingheng_next');
  var busy = false;

  function isPhone(v) { return /^1[3-9]\d{9}$/.test(v); }
  function isEmail(v) { return /^[\w.-]+@[\w.-]+\.\w+$/.test(v); }

  function tip(message, type) {
    var el = $('#zhangjingheng_phone_tip');
    el.textContent = message || '';
    el.className = 'zhangjingheng_auth_tip' + (type ? ' zj_' + type : '');
  }

  /* 输入即校验：只有格式合法才点亮「下一步」（对应截图里的灰红/实红两种状态） */
  function refresh() {
    var value = input.value.trim();
    var valid = isPhone(value) || isEmail(value);
    next.disabled = !valid || busy;
    if (value && !valid) {
      tip('请输入 11 位手机号或完整邮箱地址', 'error');
    } else if (tipTextIsFormatError()) {
      tip('');
    }
    return valid;
  }

  function tipTextIsFormatError() {
    return $('#zhangjingheng_phone_tip').textContent.indexOf('请输入 11 位') === 0;
  }

  /* 下一步：先问后端账号是否存在，再决定去哪一页 */
  function goNext() {
    var account = input.value.trim();
    if (!(isPhone(account) || isEmail(account))) { return; }
    busy = true;
    next.disabled = true;
    next.textContent = '正在查询账号…';
    tip('正在查询账号…');

    yoopu.auth.checkAccount(account).then(function (data) {
      busy = false;
      next.textContent = '下一步';
      var mode = data.exists ? 'login' : 'register';
      location.href = 'register.html?account=' + encodeURIComponent(account) + '&mode=' + mode;
    }).catch(function (err) {
      busy = false;
      next.disabled = false;
      next.textContent = '下一步';
      tip(err.message || '查询失败，请稍后重试', 'error');
    });
  }

  /* ============================================================
   * 事件绑定
   * ============================================================ */
  input.addEventListener('input', refresh);
  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') { event.preventDefault(); goNext(); }
  });

  $('#zhangjingheng_phone_form').addEventListener('submit', function (event) {
    event.preventDefault();
    goNext();
  });

  $('#zhangjingheng_phone_back').addEventListener('click', function () {
    if (history.length > 1) { history.back(); } else { location.href = 'login.html'; }
  });

  $('#zhangjingheng_back_wechat').addEventListener('click', function () {
    location.href = 'login.html';
  });

  yoopu.$$('[data-social]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      yoopu.toast(btn.dataset.social + ' 登录为演示占位，课程环境仅实现微信与手机号');
    });
  });

  /* 初始化 */
  refresh();
  yoopu.api.probe().then(function (online) {
    if (!online) { tip('静态预览：离线演示验证码固定为 123456', 'ok'); }
  });
})();
