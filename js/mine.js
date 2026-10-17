/* ============================================================
 * 有谱么 APP 一比一复刻 · 我的页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/user.json、data/songs.json
 * 功能：昵称/头像、乐器与黑夜模式切换（本地持久化）、
 *       通知红点、客服/关于等入口、退出登录、后台管理隐藏入口
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var userData = null;

  /* ============================================================
   * 顶部资料：昵称 + 头像
   * ============================================================ */
  function renderTop() {
    var profile = userData.profile;
    yoopu.$('#zhangjingheng_mine_nick').textContent = profile.name;
    yoopu.$('#zhangjingheng_mine_avatar_img').src = profile.avatar;
    yoopu.$('#zhangjingheng_mine_avatar_img').alt = profile.name + '头像';
  }

  /* ============================================================
   * 乐器选择：吉他 / 尤克里里 / 钢琴 循环
   * ============================================================ */
  function bindInstrument() {
    var instruments = ['吉他', '尤克里里', '钢琴'];
    var current = yoopu.store.get('instrument', instruments[0]);
    paintInstrument(current);

    function paintInstrument(value) {
      yoopu.$('#zhangjingheng_instrument_value').innerHTML =
        value + ' ' + yoopu.icon('zj-sortupdown');
    }

    yoopu.$('#zhangjingheng_row_instrument').addEventListener('click', function () {
      var idx = instruments.indexOf(current);
      current = instruments[(idx + 1) % instruments.length];
      yoopu.store.set('instrument', current);
      paintInstrument(current);
      yoopu.toast('已切换乐器：' + current);
    });
  }

  /* ============================================================
   * 黑夜模式：自动 / 开启 / 关闭 循环
   * ============================================================ */
  function bindDarkMode() {
    var modes = ['自动', '开启', '关闭'];
    var current = yoopu.store.get('darkMode', modes[0]);
    paintDarkMode(current);

    function paintDarkMode(value) {
      yoopu.$('#zhangjingheng_darkmode_value').innerHTML =
        value + ' ' + yoopu.icon('zj-sortupdown');
    }

    yoopu.$('#zhangjingheng_row_darkmode').addEventListener('click', function () {
      var idx = modes.indexOf(current);
      current = modes[(idx + 1) % modes.length];
      yoopu.store.set('darkMode', current);
      paintDarkMode(current);
      yoopu.toast('黑夜模式：' + current);
    });
  }

  /* ============================================================
   * 其他入口
   * ============================================================ */
  function bindEntries() {
    yoopu.$('#zhangjingheng_btn_profile').addEventListener('click', function () {
      yoopu.toast('我的个人页（演示）');
    });
    yoopu.$('#zhangjingheng_btn_edit').addEventListener('click', function () {
      yoopu.toast('编辑个人信息（演示）');
    });
    yoopu.$('#zhangjingheng_btn_vip').addEventListener('click', function () {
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
      yoopu.toast('隐私设置（演示）');
    });
    yoopu.$('#zhangjingheng_btn_logout').addEventListener('click', function () {
      yoopu.store.set('logged', false);
      yoopu.toast('已退出登录');
      setTimeout(function () { location.href = 'login.html'; }, 600);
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
  });
})();
