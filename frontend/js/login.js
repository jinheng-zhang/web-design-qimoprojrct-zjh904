/* ============================================================
 * 有谱么 APP 一比一复刻 · 登录入口脚本（微信一键登录）
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 功能：微信模拟授权登录（POST /api/auth/wechat）、游客进入、
 *       其它登录方式分流、离线（静态预览）降级
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var $ = yoopu.$;

  /* 已登录直接回首页（?force=1 可停留在登录页，便于截图演示） */
  if (yoopu.auth.isLogged() && location.search.indexOf('force=1') === -1) {
    location.replace(yoopu.auth.isAdmin() ? 'admin.html' : 'index.html');
    return;
  }

  function tip(message, type) {
    var el = $('#zhangjingheng_wx_tip');
    el.textContent = message || '';
    el.className = 'zhangjingheng_auth_tip' + (type ? ' zj_' + type : '');
  }

  /* 上次登录的微信昵称：本地有记录就直接显示，模拟「记忆账号」 */
  function paintLastAccount() {
    var last = yoopu.store.get('lastWechatNick', '');
    if (last) {
      $('#zhangjingheng_wx_name').textContent = last;
      $('#zhangjingheng_wx_hint').textContent = '上次通过微信授权登录';
    }
  }

  function setBusy(busy) {
    var btn = $('#zhangjingheng_wx_login');
    btn.disabled = !!busy;
    btn.querySelector('span').textContent = busy ? '正在授权…' : '微信一键登录';
  }

  /* 微信一键登录：后端返回令牌与用户信息 */
  function wechatLogin() {
    setBusy(true);
    tip('正在唤起微信授权…');
    yoopu.auth.wechatLogin({ openid: 'wx_demo_904', nickname: $('#zhangjingheng_wx_name').textContent })
      .then(function (data) {
        setBusy(false);
        yoopu.store.set('lastWechatNick', data.user ? data.user.nickname : '恒星');
        tip('授权成功，正在进入有谱么…', 'ok');
        setTimeout(function () {
          location.href = data.user && data.user.role === 'admin' ? 'admin.html' : 'index.html';
        }, 600);
      })
      .catch(function (err) {
        setBusy(false);
        tip(err.message || '微信授权失败，请改用手机号登录', 'error');
      });
  }

  /* ============================================================
   * 事件绑定
   * ============================================================ */
  $('#zhangjingheng_wx_login').addEventListener('click', wechatLogin);

  $('#zhangjingheng_skip').addEventListener('click', function () {
    yoopu.toast('已进入游客模式，收藏与练琴记录只保存在本机');
    setTimeout(function () { location.href = 'index.html'; }, 400);
  });

  $('#zhangjingheng_auth_back').addEventListener('click', function () {
    if (history.length > 1) { history.back(); } else { location.href = 'index.html'; }
  });

  $('#zhangjingheng_login_phone').addEventListener('click', function () {
    location.href = 'login-phone.html';
  });

  yoopu.$$('[data-social]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      yoopu.toast(btn.dataset.social + ' 登录为演示占位，课程环境仅实现微信与手机号');
    });
  });

  /* ============================================================
   * 初始化
   * ============================================================ */
  paintLastAccount();

  yoopu.api.probe().then(function (online) {
    if (!online) {
      tip('当前为静态预览：登录状态只保存在本机浏览器，验证码固定 123456', 'ok');
    }
  });
})();
