/* ============================================================
 * 有谱么 APP 一比一复刻 · 我的个人页（二级页面）脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 数据接口：data/user.json
 * 功能：返回、更多菜单、作品分类切换（全部/有声/无声/指弹）、视图切换、空态提示
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var EMPTY_TEXT = {
    all: '哎呀，没有....',
    voice: '还没有有声作品',
    silent: '还没有无声作品',
    finger: '还没有指弹作品'
  };

  /* 返回 */
  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () {
    history.back();
  });

  /* 右上角更多 */
  yoopu.$('#zhangjingheng_btn_more').addEventListener('click', function () {
    yoopu.toast('分享主页 / 举报（演示）');
  });

  /* 作品分类切换 */
  yoopu.$$('#zhangjingheng_profile_tabs button[data-ptab]').forEach(function (tab) {
    tab.addEventListener('click', function () {
      yoopu.$$('#zhangjingheng_profile_tabs button[data-ptab]').forEach(function (t) { t.classList.remove('zj_active'); });
      tab.classList.add('zj_active');
      yoopu.$('#zhangjingheng_profile_empty p').textContent = EMPTY_TEXT[tab.dataset.ptab] || EMPTY_TEXT.all;
    });
  });

  /* 视图切换：列表 / 网格 */
  var gridMode = false;
  yoopu.$('#zhangjingheng_btn_viewmode').addEventListener('click', function () {
    gridMode = !gridMode;
    this.innerHTML = yoopu.icon(gridMode ? 'zj-sort' : 'zj-list');
    yoopu.toast(gridMode ? '已切换为网格视图' : '已切换为列表视图');
  });

  /* 资料填充 */
  yoopu.fetchJSON('data/user.json').then(function (data) {
    var profile = data.profile;
    yoopu.$('#zhangjingheng_profile_name').textContent = profile.name;
    yoopu.$('#zhangjingheng_profile_place').textContent = profile.location || '地球';
    yoopu.$('#zhangjingheng_pu_age').textContent = profile.puAge || '1.6年';
  }).catch(function (err) {
    console.error('user 接口失败', err);
  });
})();
