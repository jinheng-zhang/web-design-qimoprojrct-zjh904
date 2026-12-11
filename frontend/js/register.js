/* ============================================================
 * 有谱么 APP 一比一复刻 · 创建账号 / 验证码登录脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：按 URL 参数切换「创建账号」「验证码登录」两种文案；
 *       发送验证码（60 秒倒计时）、6 位校验、验证通过即登录或建号
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;
  var $ = yoopu.$;

  if (yoopu.auth.isLogged() && location.search.indexOf('force=1') === -1) {
    location.replace(yoopu.auth.isAdmin() ? 'admin.html' : 'index.html');
    return;
  }

  /* ============================================================
   * 读取上一页传来的账号与模式
   * ============================================================ */
  function param(name) {
    var match = new RegExp('[?&]' + name + '=([^&#]*)').exec(location.search);
    return match ? decodeURIComponent(match[1]) : '';
  }

  var account = param('account') || yoopu.store.get('pendingAccount', '');
  var mode = param('mode') === 'login' ? 'login' : 'register';
  var scene = mode === 'login' ? 'login' : 'register';

  /* 没有账号就直接回到输入页，避免出现空表单 */
  if (!account) {
    location.replace('login-phone.html');
    return;
  }
  yoopu.store.set('pendingAccount', account);

  function isPhone(v) { return /^1[3-9]\d{9}$/.test(v); }
  function isEmail(v) { return /^[\w.-]+@[\w.-]+\.\w+$/.test(v); }
  function isAccountName(v) { return /^[A-Za-z0-9_.-]{3,60}$/.test(v); }

  var input = $('#zhangjingheng_code');
  var next = $('#zhangjingheng_reg_btn');
  var codeBtn = $('#zhangjingheng_code_btn');
  var countdown = 0;
  var timer = null;
  var busy = false;

  function tip(message, type) {
    var el = $('#zhangjingheng_reg_tip');
    el.textContent = message || '';
    el.className = 'zhangjingheng_auth_tip' + (type ? ' zj_' + type : '');
  }

  /* ============================================================
   * 文案：创建账号（账号不存在）/ 验证码登录（欢迎回来）
   * ============================================================ */
  function paintHeader() {
    var title = $('#zhangjingheng_reg_title');
    var sub = $('#zhangjingheng_reg_sub');
    $('#zhangjingheng_reg_account').textContent = account;

    if (mode === 'login') {
      title.textContent = '验证码登录';
      sub.textContent = '欢迎回来，输入验证码即可登录';
      document.title = '有谱么 · 验证码登录 — 张敬恒 24001010904';
      codeBtn.textContent = '获取验证码';
    } else {
      title.textContent = '创建账号';
      sub.textContent = '未注册的将生成新账号';
      document.title = '有谱么 · 创建账号 — 张敬恒 24001010904';
      codeBtn.textContent = '发送验证码';
    }
  }

  /* ============================================================
   * 发送验证码：60 秒倒计时，演示环境直接把验证码显示在提示里
   * ============================================================ */
  function startCountdown(seconds) {
    countdown = seconds || 60;
    codeBtn.classList.add('zj_disabled');
    codeBtn.textContent = countdown + ' 秒后重发';
    timer = setInterval(function () {
      countdown -= 1;
      if (countdown <= 0) {
        clearInterval(timer);
        codeBtn.classList.remove('zj_disabled');
        codeBtn.textContent = mode === 'login' ? '重新获取' : '重新发送';
        return;
      }
      codeBtn.textContent = countdown + ' 秒后重发';
    }, 1000);
  }

  function sendCode() {
    if (countdown > 0) { return; }
    codeBtn.classList.add('zj_disabled');
    codeBtn.textContent = '发送中…';

    yoopu.auth.sendCode(account, scene).then(function (data) {
      startCountdown(data.resendAfter || 60);
      if (data.code) {
        tip('验证码已发送：' + data.code + '（课程演示环境直接返回，5 分钟内有效）', 'ok');
      } else {
        tip('验证码已发送，请查收短信或邮件', 'ok');
      }
      input.focus();
    }).catch(function (err) {
      codeBtn.classList.remove('zj_disabled');
      codeBtn.textContent = mode === 'login' ? '获取验证码' : '发送验证码';
      tip(err.message || '发送失败，请稍后重试', 'error');
    });
  }

  /* ============================================================
   * 下一步：校验通过后登录 / 建号
   * ============================================================ */
  function refresh() {
    var value = input.value.replace(/\D/g, '');
    if (value !== input.value) { input.value = value; }
    next.disabled = value.length !== 6 || busy;
  }

  function submit() {
    var code = input.value.replace(/\D/g, '');
    if (code.length !== 6) {
      tip('请输入 6 位数字验证码', 'error');
      input.focus();
      return;
    }
    busy = true;
    next.disabled = true;
    next.textContent = mode === 'login' ? '正在登录…' : '正在创建…';
    tip('正在校验验证码…');

    yoopu.auth.loginByCode(account, code).then(function (data) {
      busy = false;
      next.textContent = '下一步';
      yoopu.store.set('pendingAccount', '');
      yoopu.toast(data.created ? '账号创建成功，已自动登录' : '登录成功，欢迎回来');
      tip(data.created ? '账号创建成功，正在进入…' : '登录成功，正在进入…', 'ok');
      setTimeout(function () {
        location.href = data.user && data.user.role === 'admin' ? 'admin.html' : 'index.html';
      }, 700);
    }).catch(function (err) {
      busy = false;
      next.disabled = false;
      next.textContent = '下一步';
      tip(err.message || '验证失败，请重新输入', 'error');
      input.focus();
    });
  }

  /* ============================================================
   * 事件绑定
   * ============================================================ */
  codeBtn.addEventListener('click', sendCode);
  input.addEventListener('input', refresh);
  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') { event.preventDefault(); submit(); }
  });
  $('#zhangjingheng_register_form').addEventListener('submit', function (event) {
    event.preventDefault();
    submit();
  });

  $('#zhangjingheng_reg_back').addEventListener('click', function () {
    location.href = 'login-phone.html' + (account ? '?account=' + encodeURIComponent(account) : '');
  });
  $('#zhangjingheng_reg_change').addEventListener('click', function () {
    location.href = 'login-phone.html?account=' + encodeURIComponent(account);
  });
  $('#zhangjingheng_reg_wechat').addEventListener('click', function () {
    location.href = 'login.html';
  });
  yoopu.$$('[data-social]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      yoopu.toast(btn.dataset.social + ' 登录为演示占位，课程环境仅实现微信与手机号');
    });
  });

  /* ============================================================
   * 初始化
   * ============================================================ */
  paintHeader();
  refresh();

  /* 进入即下发验证码（上一页已点过「下一步」，这里不再让用户多点一次） */
  if (isPhone(account) || isEmail(account) || isAccountName(account)) {
    setTimeout(function () {
      sendCode();
      input.focus();
    }, 320);
  } else {
    input.focus();
  }

  yoopu.api.probe().then(function (online) {
    if (!online) {
      tip('静态预览：离线演示验证码固定为 123456', 'ok');
    } else if (!isPhone(account) && !isEmail(account) && !isAccountName(account)) {
      tip('该账号格式无法接收验证码，请返回重新输入', 'error');
    }
  });
})();
