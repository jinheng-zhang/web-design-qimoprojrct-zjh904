/* ============================================================
 * 有谱么 APP 一比一复刻 · 练琴记录页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-07
 * 数据接口：data/practice.json
 * 功能：月份切换、当日统计、打卡日历（红圈/今天虚线）、练习排名
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var practice = null;
  var viewYear = 0;
  var viewMonth = 0; /* 0 = 一月 */

  /* ============================================================
   * 统计卡渲染
   * ============================================================ */
  function renderStats() {
    yoopu.$('#zhangjingheng_p_today').textContent = practice.todayMinutes;
    yoopu.$('#zhangjingheng_p_goal').textContent = practice.goalMinutes;
    yoopu.$('#zhangjingheng_p_total').textContent = practice.monthMinutes;
    yoopu.$('#zhangjingheng_p_rank').textContent = practice.rankBoard;
  }

  /* ============================================================
   * 日历渲染（周日起始；数据月打卡日红圈、今天虚线红圈）
   * ============================================================ */
  function renderCalendar() {
    var monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    yoopu.$('#zhangjingheng_p_month').textContent = viewYear + '年' + monthNames[viewMonth];

    var firstDay = new Date(viewYear, viewMonth, 1).getDay();
    var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    var today = new Date();
    var isDataMonth = viewYear === practice.year && viewMonth === practice.month - 1;
    var isTodayMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();

    var html = '';
    for (var i = 0; i < firstDay; i++) { html += '<span class="zhangjingheng_pcal_day"></span>'; }
    for (var d = 1; d <= daysInMonth; d++) {
      var cls = 'zhangjingheng_pcal_day';
      if (isTodayMonth && d === today.getDate()) {
        /* 今天：红色虚线圈（与截图一致，优先于打卡实线圈） */
        cls += ' zj_today';
      } else if (isDataMonth && practice.checkinDays.indexOf(d) !== -1) {
        cls += ' zj_done';
      }
      html += '<span class="' + cls + '"><span>' + d + '</span></span>';
    }
    yoopu.$('#zhangjingheng_p_cal').innerHTML = html;
  }

  /* ============================================================
   * 练习排名
   * ============================================================ */
  function renderRanking() {
    yoopu.$('#zhangjingheng_p_ranking').innerHTML = practice.ranking.map(function (item) {
      return '<div class="zhangjingheng_prow">' +
        '<span class="zj_flex1"><b>' + yoopu.escapeHTML(item.name) + '</b>' +
        '<small>' + yoopu.escapeHTML(item.artist) + '</small></span>' +
        '<span class="zhangjingheng_prow_min">' + item.minutes + ' 分钟' +
        '<small>练习' + item.times + '次</small></span></div>';
    }).join('') || '<div class="zhangjingheng_prow"><span class="zj_text_sm">本月还没有练习记录</span></div>';
  }

  /* ============================================================
   * 月份切换
   * ============================================================ */
  function bindMonthNav() {
    yoopu.$('#zhangjingheng_p_prev').addEventListener('click', function () {
      viewMonth -= 1;
      if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
      renderCalendar();
    });
    yoopu.$('#zhangjingheng_p_next').addEventListener('click', function () {
      viewMonth += 1;
      if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
      renderCalendar();
    });
  }

  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });

  yoopu.fetchJSON('data/practice.json').then(function (data) {
    practice = data;
    viewYear = data.year;
    viewMonth = data.month - 1;
    renderStats();
    renderCalendar();
    renderRanking();
    bindMonthNav();
  }).catch(function (err) {
    console.error('practice 接口失败', err);
  });
})();
