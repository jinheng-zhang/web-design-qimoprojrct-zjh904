/* ============================================================
 * 有谱么 APP 一比一复刻 · 排行榜页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-07
 * 数据接口：data/ranking.json、data/songs.json
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var songsMap = {};
  var currentTab = 'hot';

  function badgeClass(rank) {
    return rank <= 3 ? 'zj_' + rank : '';
  }

  /* 热门曲谱榜 */
  function renderHotSongs(list) {
    return list.map(function (item) {
      var song = songsMap[item.songId];
      if (!song) { return ''; }
      return '<a class="zhangjingheng_rankitem" href="song.html?id=' + song.id + '">' +
        '<span class="zhangjingheng_rankitem_badge ' + badgeClass(item.rank) + '">' + item.rank + '</span>' +
        '<img class="zhangjingheng_rankitem_cover" src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
        '<div class="zj_flex1">' +
        '<div class="zhangjingheng_rankitem_name zj_ellipsis">' + yoopu.escapeHTML(song.name) + '</div>' +
        '<div class="zhangjingheng_rankitem_desc zj_ellipsis">' + yoopu.escapeHTML(song.artist) + ' · ' + yoopu.escapeHTML(song.types.join(' / ')) + '</div>' +
        '</div>' +
        '<div class="zhangjingheng_rankitem_score">' + item.score + '<small>浏览</small></div></a>';
    }).join('');
  }

  /* 练琴榜 */
  function renderPracticeUsers(list) {
    return list.map(function (item) {
      return '<div class="zhangjingheng_rankitem">' +
        '<span class="zhangjingheng_rankitem_badge ' + badgeClass(item.rank) + '">' + item.rank + '</span>' +
        '<img class="zhangjingheng_rankitem_avatar" src="' + item.avatar + '" alt="' + yoopu.escapeHTML(item.name) + '头像">' +
        '<div class="zj_flex1">' +
        '<div class="zhangjingheng_rankitem_name zj_ellipsis">' + yoopu.escapeHTML(item.name) + '</div>' +
        '<div class="zhangjingheng_rankitem_desc">' + yoopu.escapeHTML(item.instrument) + '</div>' +
        '</div>' +
        '<div class="zhangjingheng_rankitem_score">' + yoopu.formatMinutes(item.minutes) + '<small>本周练琴</small></div></div>';
    }).join('');
  }

  /* 收藏榜 */
  function renderCollectSongs(list) {
    return list.map(function (item) {
      var song = songsMap[item.songId];
      if (!song) { return ''; }
      return '<a class="zhangjingheng_rankitem" href="song.html?id=' + song.id + '">' +
        '<span class="zhangjingheng_rankitem_badge ' + badgeClass(item.rank) + '">' + item.rank + '</span>' +
        '<img class="zhangjingheng_rankitem_cover" src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
        '<div class="zj_flex1">' +
        '<div class="zhangjingheng_rankitem_name zj_ellipsis">' + yoopu.escapeHTML(song.name) + '</div>' +
        '<div class="zhangjingheng_rankitem_desc zj_ellipsis">' + yoopu.escapeHTML(song.artist) + '</div>' +
        '</div>' +
        '<div class="zhangjingheng_rankitem_score">' + item.score + '<small>被收藏</small></div></a>';
    }).join('');
  }

  function renderList(data) {
    var html = '';
    if (currentTab === 'hot') { html = renderHotSongs(data.hotSongs); }
    if (currentTab === 'practice') { html = renderPracticeUsers(data.practiceUsers); }
    if (currentTab === 'collect') { html = renderCollectSongs(data.collectSongs); }
    yoopu.$('#zhangjingheng_rank_list').innerHTML = html ||
      '<div class="zj_empty">' + yoopu.icon('zj-trophy') + '<p>榜单数据加载中…</p></div>';
  }

  function bindTabs() {
    yoopu.$$('#zhangjingheng_rank_tabs .zj_chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        yoopu.$$('#zhangjingheng_rank_tabs .zj_chip').forEach(function (c) { c.classList.remove('zj_active'); });
        chip.classList.add('zj_active');
        currentTab = chip.dataset.tab;
        yoopu.fetchJSON('data/ranking.json').then(renderList).catch(function (err) {
          console.error('ranking 接口失败', err);
        });
      });
    });
  }

  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  yoopu.$('#zhangjingheng_btn_rule').addEventListener('click', function () {
    yoopu.toast('热门榜按浏览量排序，练琴榜按本周练琴时长排序');
  });

  bindTabs();

  /* 并行加载曲谱基础数据与榜单数据 */
  Promise.all([
    yoopu.fetchJSON('data/songs.json'),
    yoopu.fetchJSON('data/ranking.json')
  ]).then(function (results) {
    results[0].songs.forEach(function (song) { songsMap[song.id] = song; });
    renderList(results[1]);
  }).catch(function (err) {
    console.error('接口加载失败', err);
    yoopu.$('#zhangjingheng_rank_list').innerHTML =
      '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>';
  });
})();
