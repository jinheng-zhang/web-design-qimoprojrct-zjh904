/* ============================================================
 * 有谱么 APP 一比一复刻 · 注册页脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 功能：账号/昵称/密码校验、密码强度提示、注册即登录
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  if (yoopu.auth.isLogged()) {
    location.replace('index.html');
    return;
  }

  function isPhone(value) { return /^1[3-9]\d{9}$/.test(value); }
  function isEmail(value) { return /^[\w.-]+@[\w.-]+\.\w+$/.test(value); }

  function tip(message, type) {
    var el = yoopu.$('#zhangjingheng_reg_tip');
    el.textContent = message || '';
    el.className = 'zhangjingheng_auth_tip' + (type ? ' zj_' + type : '');
  }

  function markInvalid(input, invalid) {
    var field = input.closest('.zhangjingheng_login_field');
    if (field) { field.classList.toggle('zj_invalid', !!invalid); }
  }

  /* 密码强度：长度 + 字符种类，仅作提示，最终以后端规则为准 */
  function strength(pwd) {
    var score = 0;
    if (pwd.length >= 8) { score += 1; }
    if (pwd.length >= 12) { score += 1; }
    if (/[A-Za-z]/.test(pwd) && /\d/.test(pwd)) { score += 1; }
    if (/[^A-Za-z0-9]/.test(pwd)) { score += 1; }
    if (score <= 2) { return { label: '弱', color: '#b52f24' }; }
    if (score === 3) { return { label: '中', color: '#c98a2e' }; }
    return { label: '强', color: '#2e7d32' };
  }

  function bindEye() {
    var eye = yoopu.$('#zhangjingheng_reg_eye');
    var pwd = yoopu.$('#zhangjingheng_reg_password');
    eye.addEventListener('click', function () {
      var hidden = pwd.type === 'password';
      pwd.type = hidden ? 'text' : 'password';
      eye.textContent = hidden ? '隐藏' : '显示';
    });
  }

  function bindStrength() {
    var pwd = yoopu.$('#zhangjingheng_reg_password');
    pwd.addEventListener('input', function () {
      if (!pwd.value) { tip(''); return; }
      var level = strength(pwd.value);
      var el = yoopu.$('#zhangjingheng_reg_tip');
      el.innerHTML = '密码强度：<b style="color:' + level.color + '">' + level.label + '</b>' +
        '（至少 8 位，需同时包含字母和数字）';
      el.className = 'zhangjingheng_auth_tip';
    });
  }

  function validate() {
    var account = yoopu.$('#zhangjingheng_reg_account');
    var nickname = yoopu.$('#zhangjingheng_reg_nickname');
    var pwd = yoopu.$('#zhangjingheng_reg_password');
    var confirm = yoopu.$('#zhangjingheng_reg_confirm');

    var accountValue = account.value.trim();
    if (!isPhone(accountValue) && !isEmail(accountValue)) {
      markInvalid(account, true);
      tip('请输入正确的手机号或邮箱', 'error');
      account.focus();
      return null;
    }
    markInvalid(account, false);

    var nickValue = nickname.value.trim();
    if (nickValue.length < 2 || nickValue.length > 12) {
      markInvalid(nickname, true);
      tip('昵称长度需在 2–12 个字之间', 'error');
      nickname.focus();
      return null;
    }
    markInvalid(nickname, false);

    if (pwd.value.length < 8 || !/[A-Za-z]/.test(pwd.value) || !/\d/.test(pwd.value)) {
      markInvalid(pwd, true);
      tip('密码至少 8 位，且需同时包含字母和数字', 'error');
      pwd.focus();
      return null;
    }
    markInvalid(pwd, false);

    if (confirm.value !== pwd.value) {
      markInvalid(confirm, true);
      tip('两次输入的密码不一致', 'error');
      confirm.focus();
      return null;
    }
    markInvalid(confirm, false);

    if (!yoopu.$('#zhangjingheng_reg_agree').checked) {
      tip('请先阅读并同意用户协议和隐私政策', 'error');
      return null;
    }

    return {
      account: accountValue,
      nickname: nickValue,
      password: pwd.value,
      instrument: yoopu.$('#zhangjingheng_reg_instrument').value
    };
  }

  function setBusy(busy) {
    var btn = yoopu.$('#zhangjingheng_reg_btn');
    btn.disabled = !!busy;
    btn.textContent = busy ? '注册中…' : '注册并登录';
  }

  function bindForm() {
    yoopu.$('#zhangjingheng_register_form').addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = validate();
      if (!payload) { return; }

      setBusy(true);
      tip('正在创建账号…');
      yoopu.auth.register(payload).then(function () {
        setBusy(false);
        yoopu.toast('注册成功，已自动登录');
        setTimeout(function () { location.href = 'index.html'; }, 800);
      }).catch(function (err) {
        setBusy(false);
        tip(err.message || '注册失败，请稍后重试', 'error');
      });
    });

    yoopu.api.probe().then(function (online) {
      if (!online) {
        tip('当前为静态预览：账号只保存在本机浏览器', 'ok');
      }
    });
  }

  bindEye();
  bindStrength();
  bindForm();
})();
