/* ============================================================
 * 有谱么 APP 一比一复刻 · 我的个人页（二级页面）脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 功能：返回、更多菜单、作品分类切换（全部/六线谱/和弦谱/指弹谱）、
 *       视图切换、空态提示
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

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
      yoopu.toast('「' + tab.textContent + '」下暂无作品');
    });
  });

  /* 视图切换 */
  yoopu.$('#zhangjingheng_btn_viewmode').addEventListener('click', function () {
    yoopu.toast('切换列表 / 网格视图（演示）');
  });
})();
