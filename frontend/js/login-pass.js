/* ============================================================
 * 有谱么 APP 一比一复刻 · 账号密码登录脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：账号格式校验、密码显隐、调用 POST /api/auth/login，
 *       管理员登录后直接进入后台，普通用户回首页
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;
  var $ = yoopu.$;

  if (yoopu.auth.isLogged() && location.search.indexOf('force=1') === -1) {
    location.replace(yoopu.auth.isAdmin() ? 'admin.html' : 'index.html');
    return;
  }

  var accountInput = $('#zhangjingheng_account');
  var passwordInput = $('#zhangjingheng_password');
  var submitBtn = $('#zhangjingheng_pass_btn');

  function isPhone(v) { return /^1[3-9]\d{9}$/.test(v); }
  function isEmail(v) { return /^[\w.-]+@[\w.-]+\.\w+$/.test(v); }
  /* 账号兼容学号与自定义账号：6–30 位字母、数字、下划线 */
  function isAccount(v) { return isPhone(v) || isEmail(v) || /^[A-Za-z0-9_.-]{3,60}$/.test(v); }

  function tip(message, type) {
    var el = $('#zhangjingheng_pass_tip');
    el.textContent = message || '';
    el.className = 'zhangjingheng_auth_tip' + (type ? ' zj_' + type : '');
  }

  function markInvalid(input, invalid) {
    var field = input.closest('.zhangjingheng_auth_input');
    if (field) { field.classList.toggle('zj_invalid', !!invalid); }
  }

  function setBusy(busy) {
    submitBtn.disabled = !!busy;
    submitBtn.textContent = busy ? '登录中…' : '登 录';
  }

  function submit() {
    var account = accountInput.value.trim();
    if (!isAccount(account)) {
      markInvalid(accountInput, true);
      tip('请输入正确的手机号、邮箱或账号', 'error');
      accountInput.focus();
      return;
    }
    markInvalid(accountInput, false);

    if (passwordInput.value.length < 6) {
      markInvalid(passwordInput, true);
      tip('密码至少 6 位', 'error');
      passwordInput.focus();
      return;
    }
    markInvalid(passwordInput, false);

    setBusy(true);
    tip('正在验证账号…');
    yoopu.auth.login(account, passwordInput.value).then(function () {
      setBusy(false);
      yoopu.toast('登录成功，欢迎回来');
      tip('登录成功，正在进入…', 'ok');
      setTimeout(function () {
        location.href = yoopu.auth.isAdmin() ? 'admin.html' : 'index.html';
      }, 600);
    }).catch(function (err) {
      setBusy(false);
      markInvalid(passwordInput, true);
      tip(err.message || '登录失败，请检查账号密码', 'error');
    });
  }

  /* ============================================================
   * 事件绑定
   * ============================================================ */
  $('#zhangjingheng_pass_form').addEventListener('submit', function (event) {
    event.preventDefault();
    submit();
  });

  $('#zhangjingheng_eye').addEventListener('click', function () {
    var hidden = passwordInput.type === 'password';
    passwordInput.type = hidden ? 'text' : 'password';
    this.textContent = hidden ? '隐藏' : '显示';
  });

  $('#zhangjingheng_pass_back').addEventListener('click', function () {
    if (history.length > 1) { history.back(); } else { location.href = 'login.html'; }
  });
  $('#zhangjingheng_pass_wechat').addEventListener('click', function () { location.href = 'login.html'; });
  $('#zhangjingheng_pass_phone').addEventListener('click', function () { location.href = 'login-phone.html'; });
  yoopu.$$('[data-social]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      yoopu.toast(btn.dataset.social + ' 登录为演示占位，课程环境仅实现微信与手机号');
    });
  });

  yoopu.api.probe().then(function (online) {
    if (!online) { tip('静态预览：登录信息只保存在本机浏览器', 'ok'); }
  });
})();
