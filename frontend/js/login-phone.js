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

  /* 已登录直接回 App 首页；后台只从账号密码登录（login-pass.html）进入 */
  if (yoopu.auth.isLogged() && location.search.indexOf('force=1') === -1) {
    location.replace('index.html');
    return;
  }

  var input = $('#zhangjingheng_account');
  var next = $('#zhangjingheng_next');
  var icOk = $('#zhangjingheng_account_ok');
  var icBad = $('#zhangjingheng_account_bad');
  var busy = false;

  function isPhone(v) { return /^1[3-9]\d{9}$/.test(v); }
  function isEmail(v) { return /^[\w.-]+@[\w.-]+\.\w+$/.test(v); }
  /* 短账号（如课程演示账号 904）同样允许直接登录 */
  function isAccountName(v) { return /^[A-Za-z0-9_.-]{3,60}$/.test(v); }

  function tip(message, type) {
    var el = $('#zhangjingheng_phone_tip');
    el.textContent = message || '';
    el.className = 'zhangjingheng_auth_tip' + (type ? ' zj_' + type : '');
  }

  /* 输入即校验：只有格式合法才点亮「下一步」；
     输入过程中只切右侧状态图标，离开输入框或点提交时才出文字提示 */
  function refresh(withTip) {
    var value = input.value.trim();
    var valid = isPhone(value) || isEmail(value) || isAccountName(value);

    next.disabled = !valid || busy;
    icOk.classList.toggle('zj_show', valid);
    icBad.classList.toggle('zj_show', !!value && !valid && !!withTip);

    /* 按内容切换键盘：纯数字给数字键盘，含 @ 给邮箱键盘 */
    if (/^\d+$/.test(value)) {
      input.setAttribute('inputmode', 'tel');
    } else if (value.indexOf('@') > -1) {
      input.setAttribute('inputmode', 'email');
    } else {
      input.setAttribute('inputmode', 'text');
    }

    if (valid) {
      tip('');
    } else if (withTip) {
      tip(value ? '请输入手机号、邮箱或账号（3 位以上）' : '请先输入手机号、邮箱或账号', 'error');
    }
    return valid;
  }

  /* 下一步：先问后端账号是否存在，再决定去哪一页 */
  function goNext() {
    var account = input.value.trim();
    if (!refresh(true)) { input.focus(); return; }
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
  input.addEventListener('input', function () { refresh(false); });
  input.addEventListener('blur', function () { refresh(true); });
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
  refresh(false);
  yoopu.api.probe().then(function (online) {
    if (!online) { tip('静态预览：离线演示验证码固定为 123456', 'ok'); }
  });
})();
