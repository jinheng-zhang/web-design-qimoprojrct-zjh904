/* ============================================================
 * 有谱么 APP 一比一复刻 · 登录页脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 功能：密码登录（后端校验）/ 验证码登录（演示）、表单校验、
 *       60 秒倒计时、登录态持久化、管理员自动跳转后台
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var mode = 'password';
  var countdown = 0;
  var countdownTimer = null;

  /* 已登录用户直接进入对应首页（带 ?force=1 可停留在登录页） */
  if (yoopu.auth.isLogged() && location.search.indexOf('force=1') === -1) {
    location.replace(yoopu.auth.isAdmin() ? 'admin.html' : 'index.html');
    return;
  }

  function isPhone(value) { return /^1[3-9]\d{9}$/.test(value); }
  function isEmail(value) { return /^[\w.-]+@[\w.-]+\.\w+$/.test(value); }
  /* 登录账号兼容学号/自定义账号：6–30 位字母、数字、下划线 */
  function isAccount(value) {
    return isPhone(value) || isEmail(value) || /^[A-Za-z0-9_.-]{6,30}$/.test(value);
  }

  function tip(message, type) {
    var el = yoopu.$('#zhangjingheng_auth_tip');
    el.textContent = message || '';
    el.className = 'zhangjingheng_auth_tip' + (type ? ' zj_' + type : '');
  }

  function markInvalid(input, invalid) {
    var field = input.closest('.zhangjingheng_login_field');
    if (field) { field.classList.toggle('zj_invalid', !!invalid); }
  }

  /* 登录模式切换 */
  function switchMode(next) {
    mode = next;
    yoopu.$$('.zhangjingheng_auth_tab').forEach(function (tab) {
      tab.classList.toggle('zj_active', tab.dataset.mode === next);
    });
    yoopu.$('#zhangjingheng_panel_password').style.display = next === 'password' ? '' : 'none';
    yoopu.$('#zhangjingheng_panel_code').style.display = next === 'code' ? '' : 'none';
    yoopu.$('#zhangjingheng_login_btn').textContent = next === 'password' ? '登 录' : '验证码登录';
    tip(next === 'password'
      ? ''
      : '演示环境：输入任意 6 位数字即可登录，正式环境应接入短信服务');
  }

  /* 验证码倒计时（60 秒） */
  function startCountdown() {
    var btn = yoopu.$('#zhangjingheng_code_btn');
    countdown = 60;
    btn.classList.add('zj_disabled');
    btn.textContent = countdown + ' 秒后重发';
    countdownTimer = setInterval(function () {
      countdown -= 1;
      if (countdown <= 0) {
        clearInterval(countdownTimer);
        btn.classList.remove('zj_disabled');
        btn.textContent = '重新获取验证码';
        return;
      }
      btn.textContent = countdown + ' 秒后重发';
    }, 1000);
  }

  function accountValid() {
    var account = yoopu.$('#zhangjingheng_account');
    var value = account.value.trim();
    var valid = isAccount(value);
    markInvalid(account, value.length > 0 && !valid);
    if (!valid) {
      tip('请输入正确的手机号、邮箱或账号', 'error');
      account.focus();
      return '';
    }
    return value;
  }

  function checkAgree() {
    if (!yoopu.$('#zhangjingheng_agree').checked) {
      tip('请先阅读并同意用户协议和隐私政策', 'error');
      return false;
    }
    return true;
  }

  function bindTabs() {
    yoopu.$$('.zhangjingheng_auth_tab').forEach(function (tab) {
      tab.addEventListener('click', function () { switchMode(tab.dataset.mode); });
    });
  }

  function bindEye() {
    var eye = yoopu.$('#zhangjingheng_eye');
    var pwd = yoopu.$('#zhangjingheng_password');
    eye.addEventListener('click', function () {
      var hidden = pwd.type === 'password';
      pwd.type = hidden ? 'text' : 'password';
      eye.textContent = hidden ? '隐藏' : '显示';
    });
  }

  function bindCodeButton() {
    yoopu.$('#zhangjingheng_code_btn').addEventListener('click', function () {
      if (countdown > 0) { return; }
      if (!accountValid()) { return; }
      startCountdown();
      tip('验证码已发送（演示版任意 6 位数字）', 'ok');
    });
  }

  /* 登录成功后统一跳转：管理员进后台，普通用户进首页 */
  function afterLogin() {
    yoopu.toast('登录成功，欢迎回到有谱么');
    setTimeout(function () {
      location.href = yoopu.auth.isAdmin() ? 'admin.html' : 'index.html';
    }, 700);
  }

  /* 密码模式：走后端 / 本地降级校验 */
  function submitPassword(accountValue) {
    var pwd = yoopu.$('#zhangjingheng_password');
    if (pwd.value.length < 8) {
      markInvalid(pwd, true);
      tip('密码至少 8 位', 'error');
      pwd.focus();
      return;
    }
    markInvalid(pwd, false);
    tip('正在验证账号…');
    setBusy(true);
    yoopu.auth.login(accountValue, pwd.value).then(function () {
      setBusy(false);
      afterLogin();
    }).catch(function (err) {
      setBusy(false);
      tip(err.message || '登录失败，请检查账号密码', 'error');
      markInvalid(pwd, true);
    });
  }

  /* 验证码模式：演示环境直接建立本地登录态 */
  function submitCode(accountValue) {
    var code = yoopu.$('#zhangjingheng_code');
    if (!/^\d{6}$/.test(code.value.trim())) {
      markInvalid(code, true);
      tip('请输入 6 位数字验证码', 'error');
      code.focus();
      return;
    }
    markInvalid(code, false);
    yoopu.store.set('user', {
      id: 'demo-' + Date.now(),
      account: accountValue,
      nickname: '琴友' + accountValue.slice(-4),
      avatar: 'assets/images/avatar-6.svg',
      instrument: '木吉他',
      role: 'user',
      demo: true
    });
    yoopu.store.set('logged', true);
    yoopu.store.set('account', accountValue);
    afterLogin();
  }

  function setBusy(busy) {
    var btn = yoopu.$('#zhangjingheng_login_btn');
    btn.disabled = !!busy;
    btn.textContent = busy ? '登录中…' : (mode === 'password' ? '登 录' : '验证码登录');
  }

  function bindForm() {
    yoopu.$('#zhangjingheng_login_form').addEventListener('submit', function (event) {
      event.preventDefault();
      var accountValue = accountValid();
      if (!accountValue) { return; }
      if (!checkAgree()) { return; }
      if (mode === 'password') { submitPassword(accountValue); }
      else { submitCode(accountValue); }
    });

    yoopu.$('#zhangjingheng_skip').addEventListener('click', function () {
      yoopu.toast('已进入游客模式，收藏将保存在本机');
    });

    /* 首次进入时提示当前数据模式 */
    yoopu.api.probe().then(function (online) {
      if (!online) {
        tip('当前为静态预览：登录信息只保存在本机浏览器', 'ok');
      }
    });
  }

  bindTabs();
  bindEye();
  bindCodeButton();
  bindForm();
})();
