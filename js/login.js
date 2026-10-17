/* ============================================================
 * 有谱么 APP 一比一复刻 · 登录页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 功能：账号格式校验、验证码 60 秒倒计时、协议勾选校验、登录态持久化
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var countdown = 0;
  var countdownTimer = null;

  /* 已登录用户直接进入首页 */
  if (yoopu.store.get('logged', false)) {
    location.replace('index.html');
  }

  function isPhone(value) { return /^1[3-9]\d{9}$/.test(value); }
  function isEmail(value) { return /^[\w.-]+@[\w.-]+\.\w+$/.test(value); }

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

  function bindForm() {
    var account = yoopu.$('#zhangjingheng_account');
    var code = yoopu.$('#zhangjingheng_code');

    yoopu.$('#zhangjingheng_code_btn').addEventListener('click', function () {
      var value = account.value.trim();
      if (!isPhone(value) && !isEmail(value)) {
        yoopu.toast('请输入正确的手机号或邮箱');
        return;
      }
      if (countdown > 0) { return; }
      startCountdown();
      yoopu.toast('验证码已发送（演示版任意 6 位数字）');
    });

    yoopu.$('#zhangjingheng_login_form').addEventListener('submit', function (event) {
      event.preventDefault();
      var accountValue = account.value.trim();
      var codeValue = code.value.trim();

      if (!isPhone(accountValue) && !isEmail(accountValue)) {
        yoopu.toast('请输入正确的手机号或邮箱');
        account.focus();
        return;
      }
      if (!/^\d{6}$/.test(codeValue)) {
        yoopu.toast('请输入 6 位数字验证码');
        code.focus();
        return;
      }
      if (!yoopu.$('#zhangjingheng_agree').checked) {
        yoopu.toast('请先阅读并同意用户协议和隐私政策');
        return;
      }

      yoopu.store.set('logged', true);
      yoopu.store.set('account', accountValue);
      yoopu.toast('登录成功，欢迎回到有谱么');
      setTimeout(function () { location.href = 'index.html'; }, 800);
    });

    yoopu.$('#zhangjingheng_skip').addEventListener('click', function () {
      yoopu.toast('已进入游客模式，收藏将保存在本机');
    });
  }

  bindForm();
})();
