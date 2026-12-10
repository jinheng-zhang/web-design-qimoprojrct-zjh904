/* ============================================================
 * 有谱么 APP 一比一复刻 · 我的页面脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 数据接口：data/user.json
 * 功能：昵称/头像、乐器与黑夜模式切换（本地持久化）、通知红点、
 *       客服/关于等入口、退出登录、后台管理隐藏入口
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var userData = null;

  /* ============================================================
   * 顶部资料：昵称 + 头像（区分已登录 / 游客两态）
   * ============================================================ */
  function renderTop() {
    var profile = (userData && userData.profile) || {};
    var session = yoopu.auth.currentUser();
    var logged = yoopu.auth.isLogged();

    var nickname = logged && session && session.nickname ? session.nickname : (logged ? profile.name : '未登录');
    var avatar = logged && session && session.avatar ? session.avatar : (logged ? profile.avatar : 'assets/images/avatar-6.svg');

    yoopu.$('#zhangjingheng_mine_nick').textContent = nickname;
    yoopu.$('#zhangjingheng_mine_avatar_img').src = avatar;
    yoopu.$('#zhangjingheng_mine_avatar_img').alt = nickname + '头像';

    /* 头像与昵称：已登录进资料编辑页，游客先去登录 */
    var target = logged ? 'profile-edit.html' : 'login.html';
    yoopu.$('#zhangjingheng_mine_nick').setAttribute('href', target);
    yoopu.$('#zhangjingheng_avatar_link').setAttribute('href', target);

    /* 已登录显示个人页与退出，游客显示登录入口 */
    yoopu.$('#zhangjingheng_btn_profile').style.display = logged ? '' : 'none';
    yoopu.$('#zhangjingheng_btn_edit').style.display = logged ? '' : 'none';
    yoopu.$('#zhangjingheng_btn_login').style.display = logged ? 'none' : '';
    yoopu.$('#zhangjingheng_btn_logout').style.display = logged ? '' : 'none';
    yoopu.$('#zhangjingheng_btn_login_row').style.display = logged ? 'none' : '';
  }

  /* 未登录时统一提示，避免误操作 */
  function requireLogin(action) {
    if (yoopu.auth.isLogged()) { return true; }
    yoopu.toast('请先登录后再' + action);
    setTimeout(function () { location.href = 'login.html'; }, 700);
    return false;
  }

  /* ============================================================
   * 乐器选择：吉他 / 尤克里里 / 钢琴 循环
   * ============================================================ */
  function bindInstrument() {
    var instruments = ['吉他', '尤克里里', '钢琴'];
    var current = yoopu.store.get('instrument', instruments[0]);

    function paint(value) {
      yoopu.$('#zhangjingheng_instrument_value').innerHTML =
        value + ' ' + yoopu.icon('zj-sortupdown');
    }
    paint(current);

    yoopu.$('#zhangjingheng_row_instrument').addEventListener('click', function () {
      var idx = instruments.indexOf(current);
      current = instruments[(idx + 1) % instruments.length];
      yoopu.store.set('instrument', current);
      paint(current);
      yoopu.toast('已切换乐器：' + current);
    });
  }

  /* ============================================================
   * 黑夜模式：自动 / 开启 / 关闭 循环
   * ============================================================ */
  function bindDarkMode() {
    var modes = ['自动', '开启', '关闭'];
    var current = yoopu.store.get('darkMode', modes[0]);

    function paint(value) {
      yoopu.$('#zhangjingheng_darkmode_value').innerHTML =
        value + ' ' + yoopu.icon('zj-sortupdown');
    }
    paint(current);

    yoopu.$('#zhangjingheng_row_darkmode').addEventListener('click', function () {
      var idx = modes.indexOf(current);
      current = modes[(idx + 1) % modes.length];
      yoopu.store.set('darkMode', current);
      paint(current);
      yoopu.toast('黑夜模式：' + current);
    });
  }

  /* ============================================================
   * 其他入口
   * ============================================================ */
  function bindEntries() {
    yoopu.$('#zhangjingheng_btn_vip').addEventListener('click', function () {
      if (!requireLogin('开通会员')) { return; }
      yoopu.toast('会员开通通道未开放（演示）');
    });
    yoopu.$('#zhangjingheng_row_service').addEventListener('click', function () {
      yoopu.toast('客服与帮助（演示）');
    });
    yoopu.$('#zhangjingheng_row_notice').addEventListener('click', function () {
      yoopu.$('#zhangjingheng_notice_dot').style.display = 'none';
      yoopu.toast('暂无新通知');
    });
    yoopu.$('#zhangjingheng_row_pc').addEventListener('click', function () {
      yoopu.toast('有谱么电脑版：yoopu.me');
    });
    yoopu.$('#zhangjingheng_row_about').addEventListener('click', function () {
      yoopu.toast('有谱么 · 随身的曲谱书（课程复刻演示版）');
    });
    yoopu.$('#zhangjingheng_row_privacy').addEventListener('click', function () {
      if (!requireLogin('修改隐私设置')) { return; }
      yoopu.toast('隐私设置（演示）');
    });
    yoopu.$('#zhangjingheng_btn_logout').addEventListener('click', function () {
      yoopu.auth.logout().then(function () {
        yoopu.toast('已退出登录');
        setTimeout(function () { location.href = 'login.html'; }, 600);
      });
    });

    /* 后台管理隐藏入口：点击底部版本文字进入 */
    yoopu.$('#zhangjingheng_mine_footer').addEventListener('click', function () {
      location.href = 'admin.html';
    });
  }

  yoopu.fetchJSON('data/user.json').then(function (data) {
    userData = data;
    renderTop();
    bindInstrument();
    bindDarkMode();
    bindEntries();
  }).catch(function (err) {
    console.error('user 接口失败', err);
    renderTop();
    bindEntries();
  });
})();
