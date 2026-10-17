/* ============================================================
 * 有谱么 APP 一比一复刻 · 后台管理页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/songs.json、data/community.json、data/ranking.json、data/user.json
 * 功能：面板切换、统计卡片、曲谱/用户/社区/谱豆管理（搜索、上下架、隐藏）
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var DATA = { songs: [], posts: [], ranking: null, user: null };
  var keyword = '';

  /* ---------- 面板切换 ---------- */
  var PANEL_TITLES = {
    overview: '数据概览', songs: '曲谱管理', users: '用户管理',
    posts: '社区管理', beans: '谱豆流水'
  };

  function switchPanel(name) {
    Object.keys(PANEL_TITLES).forEach(function (key) {
      yoopu.$('#zhangjingheng_panel_' + key).style.display = key === name ? '' : 'none';
    });
    yoopu.$$('#zhangjingheng_admin_nav .zhangjingheng_admin_nav_item').forEach(function (item) {
      item.classList.toggle('zj_active', item.dataset.panel === name);
    });
    yoopu.$('#zhangjingheng_admin_title').textContent = PANEL_TITLES[name];
  }

  function bindNav() {
    yoopu.$$('#zhangjingheng_admin_nav .zhangjingheng_admin_nav_item').forEach(function (item) {
      item.addEventListener('click', function () { switchPanel(item.dataset.panel); });
    });
  }

  /* ---------- 统计卡片 ---------- */
  function renderStats() {
    var totalPractice = (DATA.ranking.practiceUsers || []).reduce(function (sum, u) {
      return sum + u.minutes;
    }, 0);
    var stats = [
      { label: '曲谱总数', value: DATA.songs.length, sub: '较上周 +12', icon: 'zj-note' },
      { label: '注册用户', value: 32800, sub: '本周新增 +860', icon: 'zj-user' },
      { label: '社区动态', value: DATA.posts.length, sub: '待审核 2 条', icon: 'zj-comment' },
      { label: '本周练琴时长', value: Math.round(totalPractice / 60) + ' 小时', sub: '琴友 3.2 万', icon: 'zj-clock' }
    ];
    yoopu.$('#zhangjingheng_admin_stats').innerHTML = stats.map(function (s) {
      return '<div class="zhangjingheng_statcard">' +
        '<div class="zhangjingheng_statcard_top"><span>' + s.label + '</span>' +
        '<span class="zhangjingheng_statcard_icon">' + yoopu.icon(s.icon) + '</span></div>' +
        '<b>' + s.value + '</b><small>' + s.sub + '</small></div>';
    }).join('');
  }

  /* ---------- 曲谱表格 ---------- */
  function songRowHTML(song) {
    var offline = yoopu.store.get('offlineSongs_' + song.id, true);
    return '<div class="zhangjingheng_admin_trow zj_cols_song">' +
      '<img class="zhangjingheng_admin_cover" src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
      '<div class="zhangjingheng_admin_trow_name"><div><b>' + yoopu.escapeHTML(song.name) + '</b>' +
      '<small>' + yoopu.escapeHTML(song.artist) + ' · ' + yoopu.escapeHTML(song.uploader) + '</small></div></div>' +
      '<span>' + yoopu.escapeHTML(song.types.join(' / ')) + '</span>' +
      '<span>' + song.key + ' · ' + song.tempo + ' BPM</span>' +
      '<span>' + yoopu.formatCount(song.views) + '</span>' +
      '<span>' + yoopu.formatCount(song.favors) + '</span>' +
      '<div class="zhangjingheng_admin_ops">' +
      '<button class="zj_primary" data-toggle="' + song.id + '">' + (offline ? '下架' : '上架') + '</button>' +
      '<button data-edit="' + song.id + '">编辑</button>' +
      '</div></div>';
  }

  function renderSongTables() {
    var list = keyword
      ? DATA.songs.filter(function (s) {
        return s.name.indexOf(keyword) !== -1 || s.artist.indexOf(keyword) !== -1;
      })
      : DATA.songs;
    var html = list.map(songRowHTML).join('') ||
      '<div class="zhangjingheng_admin_trow zj_cols_song"><span>没有匹配的曲谱</span></div>';
    yoopu.$('#zhangjingheng_admin_songs').innerHTML = html;
    yoopu.$('#zhangjingheng_overview_songs').innerHTML =
      DATA.songs.slice(0, 5).map(songRowHTML).join('');
    yoopu.$('#zhangjingheng_song_total').textContent = '共 ' + DATA.songs.length + ' 首';
    bindSongOps();
  }

  function bindSongOps() {
    yoopu.$$('#zhangjingheng_admin_songs [data-toggle], #zhangjingheng_overview_songs [data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.toggle;
        var current = yoopu.store.get('offlineSongs_' + id, true);
        yoopu.store.set('offlineSongs_' + id, !current);
        yoopu.toast(current ? '曲谱已下架' : '曲谱已上架');
        renderSongTables();
      });
    });
    yoopu.$$('#zhangjingheng_admin_songs [data-edit], #zhangjingheng_overview_songs [data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        yoopu.toast('编辑曲谱 ' + btn.dataset.edit + '（演示）');
      });
    });
  }

  /* ---------- 用户表格 ---------- */
  function renderUserTable() {
    var users = (DATA.ranking.practiceUsers || []).filter(function (u) {
      return !keyword || u.name.indexOf(keyword) !== -1;
    });
    yoopu.$('#zhangjingheng_admin_users').innerHTML = users.map(function (u) {
      return '<div class="zhangjingheng_admin_trow zj_cols_user">' +
        '<div class="zhangjingheng_admin_trow_name">' +
        '<img class="zhangjingheng_admin_avatar" src="' + u.avatar + '" alt="' + yoopu.escapeHTML(u.name) + '头像">' +
        '<div><b>' + yoopu.escapeHTML(u.name) + '</b><small>ID: 100' + u.rank + '28</small></div></div>' +
        '<span>' + yoopu.escapeHTML(u.instrument) + '</span>' +
        '<span>' + yoopu.formatMinutes(u.minutes) + '</span>' +
        '<span>第 ' + u.rank + ' 名</span>' +
        '<div class="zhangjingheng_admin_ops">' +
        '<button data-user-detail="' + yoopu.escapeHTML(u.name) + '">详情</button>' +
        '</div></div>';
    }).join('') || '<div class="zhangjingheng_admin_trow zj_cols_user"><span>没有匹配的用户</span></div>';
    yoopu.$$('#zhangjingheng_admin_users [data-user-detail]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        yoopu.toast('查看用户「' + btn.dataset.userDetail + '」的练琴详情（演示）');
      });
    });
  }

  /* ---------- 社区表格 ---------- */
  function renderPostTable() {
    var posts = DATA.posts.filter(function (p) {
      return !keyword || p.text.indexOf(keyword) !== -1 || p.user.name.indexOf(keyword) !== -1;
    });
    yoopu.$('#zhangjingheng_admin_posts').innerHTML = posts.map(function (p) {
      return '<div class="zhangjingheng_admin_trow zj_cols_post">' +
        '<span class="zj_ellipsis" style="max-width:320px">' + yoopu.escapeHTML(p.text) + '</span>' +
        '<span>' + yoopu.escapeHTML(p.user.name) + ' · #' + yoopu.escapeHTML(p.topic) + '</span>' +
        '<span>' + p.likes + '</span>' +
        '<span>' + p.comments.length + '</span>' +
        '<span>' + yoopu.escapeHTML(p.time) + '</span>' +
        '<div class="zhangjingheng_admin_ops">' +
        '<button data-post-hide="' + p.id + '">隐藏</button>' +
        '<button class="zj_primary" data-post-top="' + p.id + '">置顶</button>' +
        '</div></div>';
    }).join('') || '<div class="zhangjingheng_admin_trow zj_cols_post"><span>没有匹配的动态</span></div>';
    yoopu.$$('#zhangjingheng_admin_posts [data-post-hide]').forEach(function (btn) {
      btn.addEventListener('click', function () { yoopu.toast('动态 ' + btn.dataset.postHide + ' 已隐藏'); });
    });
    yoopu.$$('#zhangjingheng_admin_posts [data-post-top]').forEach(function (btn) {
      btn.addEventListener('click', function () { yoopu.toast('动态 ' + btn.dataset.postTop + ' 已置顶'); });
    });
    yoopu.$('#zhangjingheng_post_total').textContent = '共 ' + DATA.posts.length + ' 条';
  }

  /* ---------- 谱豆流水 ---------- */
  function renderBeanTable() {
    yoopu.$('#zhangjingheng_admin_beans').innerHTML = (DATA.user.beansLog || []).map(function (log) {
      return '<div class="zhangjingheng_admin_trow zj_cols_bean">' +
        '<span>' + yoopu.escapeHTML(log.date) + '</span>' +
        '<span>' + yoopu.escapeHTML(log.action) + '</span>' +
        '<span style="color:' + (log.amount >= 0 ? '#2e7d32' : '#b52f24') + ';font-weight:700">' +
        (log.amount >= 0 ? '+' : '') + log.amount + '</span>' +
        '<span class="zhangjingheng_admin_state zj_on">已完成</span></div>';
    }).join('');
  }

  /* ---------- 全局搜索 ---------- */
  function bindSearch() {
    yoopu.$('#zhangjingheng_admin_search_input').addEventListener('input', function () {
      keyword = this.value.trim();
      renderSongTables();
      renderUserTable();
      renderPostTable();
    });
  }

  bindNav();
  bindSearch();

  Promise.all([
    yoopu.fetchJSON('data/songs.json'),
    yoopu.fetchJSON('data/community.json'),
    yoopu.fetchJSON('data/ranking.json'),
    yoopu.fetchJSON('data/user.json')
  ]).then(function (results) {
    DATA.songs = results[0].songs;
    DATA.posts = results[1].posts;
    DATA.ranking = results[2];
    DATA.user = results[3];
    renderStats();
    renderSongTables();
    renderUserTable();
    renderPostTable();
    renderBeanTable();
  }).catch(function (err) {
    console.error('接口加载失败', err);
    document.querySelector('.zhangjingheng_admin_main').insertAdjacentHTML('beforeend',
      '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>');
  });
})();
