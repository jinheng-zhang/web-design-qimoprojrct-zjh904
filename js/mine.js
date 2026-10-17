/* ============================================================
 * 有谱么 APP 一比一复刻 · 我的页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/user.json、data/songs.json
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var songsMap = {};
  var userData = null;

  /* 个人资料卡 */
  function renderHero() {
    var profile = userData.profile;
    var favCount = yoopu.store.get('favorites', []).length;
    var practiceMin = Math.floor(yoopu.store.get('practiceSeconds', 0) / 60) + profile.totalMinutes;
    yoopu.$('#zhangjingheng_mine_hero').innerHTML =
      '<div class="zhangjingheng_minehero_top">' +
      '<img src="' + profile.avatar + '" alt="' + yoopu.escapeHTML(profile.name) + '头像">' +
      '<div class="zj_flex1">' +
      '<div class="zhangjingheng_minehero_name">' + yoopu.escapeHTML(profile.name) + '</div>' +
      '<div class="zhangjingheng_minehero_sub">' + yoopu.escapeHTML(profile.level) + ' · ' + yoopu.escapeHTML(profile.instruments.join(' / ')) + '</div>' +
      '<div class="zhangjingheng_minehero_sub">' + yoopu.escapeHTML(profile.signature) + '</div>' +
      '</div>' +
      '<a class="zj_btn" href="login.html" style="background:rgba(255,255,255,.22)">编辑资料</a>' +
      '</div>' +
      '<div class="zhangjingheng_minehero_stats">' +
      '<div class="zhangjingheng_minehero_stat"><b>' + favCount + '</b><span>收藏曲谱</span></div>' +
      '<div class="zhangjingheng_minehero_stat"><b>' + yoopu.formatMinutes(practiceMin) + '</b><span>累计练琴</span></div>' +
      '<div class="zhangjingheng_minehero_stat"><b>' + profile.beans + '</b><span>谱豆</span></div>' +
      '</div>';
    yoopu.$('#zhangjingheng_fav_count').textContent = favCount + ' 首';
    yoopu.$('#zhangjingheng_bean_count').textContent = profile.beans + ' 谱豆';
  }

  /* 最近练琴记录 */
  function renderPracticeLog() {
    yoopu.$('#zhangjingheng_practice_log').innerHTML = userData.practiceLog.map(function (log) {
      var song = songsMap[log.songId];
      var name = song ? song.name : '未知曲谱';
      return '<a class="zj_listrow" href="' + (song ? 'song.html?id=' + song.id : 'ranking.html') + '">' +
        '<span class="zj_listrow_icon"><svg class="zj_ic"><use href="#zj-clock"/></svg></span>' +
        '<span class="zj_flex1">' + yoopu.escapeHTML(name) + '</span>' +
        '<span class="zj_text_sm">' + log.date + ' · ' + log.minutes + ' 分钟</span></a>';
    }).join('');
  }

  /* 设置开关：本地持久化 */
  function bindSettings() {
    var settings = [
      { id: '#zhangjingheng_set_simple', key: 'simpleChord', def: true },
      { id: '#zhangjingheng_set_cache', key: 'offlineCache', def: true },
      { id: '#zhangjingheng_set_push', key: 'pushNotice', def: false },
      { id: '#zhangjingheng_set_scroll', key: 'scrollTip', def: true }
    ];
    settings.forEach(function (item) {
      var input = yoopu.$(item.id);
      if (!input) { return; }
      input.checked = yoopu.store.get(item.key, item.def);
      input.addEventListener('change', function () {
        yoopu.store.set(item.key, input.checked);
        yoopu.toast(input.checked ? '已开启' : '已关闭');
      });
    });
  }

  /* 其他入口 */
  function bindEntries() {
    yoopu.$('#zhangjingheng_btn_admin').addEventListener('click', function () {
      location.href = 'admin.html';
    });
    yoopu.$('#zhangjingheng_btn_upload').addEventListener('click', function () {
      yoopu.toast('创建曲谱请前往网页版 yoopu.me');
    });
    yoopu.$('#zhangjingheng_btn_tuner').addEventListener('click', function () {
      yoopu.toast('调音器需要麦克风权限，演示版暂未开放');
    });
    yoopu.$('#zhangjingheng_btn_about').addEventListener('click', function () {
      yoopu.toast('有谱么 · 随身的曲谱书（课程复刻演示版）');
    });
    yoopu.$('#zhangjingheng_btn_logout').addEventListener('click', function () {
      yoopu.store.set('logged', false);
      yoopu.toast('已退出登录');
      setTimeout(function () { location.href = 'login.html'; }, 600);
    });
  }

  Promise.all([
    yoopu.fetchJSON('data/user.json'),
    yoopu.fetchJSON('data/songs.json')
  ]).then(function (results) {
    userData = results[0];
    results[1].songs.forEach(function (song) { songsMap[song.id] = song; });
    renderHero();
    renderPracticeLog();
    bindSettings();
    bindEntries();
  }).catch(function (err) {
    console.error('接口加载失败', err);
  });
})();
