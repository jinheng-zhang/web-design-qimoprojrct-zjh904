/* ============================================================
 * 有谱么 APP 一比一复刻 · 后台管理脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 功能：管理员令牌登录、统计接口与 Canvas 图表、曲谱增删改查、
 *       用户/社区/谱豆分页管理、离线只读降级
 * 说明：所有写操作都带 Bearer Token，后端逐条校验管理员身份
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var online = false;       /* 后端是否可用 */
  var offlineData = null;   /* 离线模式下的本地数据 */
  var bound = false;        /* 事件只绑定一次 */
  var editingId = null;     /* 当前编辑的曲谱 id，null 表示新增 */
  var lastCards = null;     /* 最近一次统计卡片数据，供图表中心值使用 */

  var state = {
    panel: 'overview',
    songs: { page: 1, pageSize: 6, keyword: '', status: '', total: 0, totalPages: 1, list: [] },
    users: { page: 1, pageSize: 6, keyword: '', total: 0, totalPages: 1, list: [] },
    posts: { page: 1, pageSize: 6, keyword: '', total: 0, totalPages: 1, list: [] },
    beans: { page: 1, pageSize: 6, keyword: '', total: 0, totalPages: 1, list: [] }
  };

  var PANEL_TITLES = {
    overview: ['数据概览', '有谱么 APP 复刻 · 运营数据面板'],
    songs: ['曲谱管理', '新增、编辑、上下架与删除，实时同步前台'],
    users: ['用户管理', '账号状态与练琴数据，禁用后令牌立即失效'],
    posts: ['社区管理', '动态审核：隐藏、置顶与删除'],
    beans: ['谱豆流水', '签到、练琴、分享产生的谱豆记录']
  };

  /* ============================================================
   * 通用工具
   * ============================================================ */
  function esc(text) { return yoopu.escapeHTML(text === undefined || text === null ? '' : text); }

  function fmtTime(value) {
    if (!value) { return '—'; }
    return String(value).replace('T', ' ').slice(0, 16);
  }

  function queryString(params) {
    var parts = [];
    Object.keys(params).forEach(function (key) {
      var value = params[key];
      if (value !== '' && value !== undefined && value !== null) {
        parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(value));
      }
    });
    return parts.length ? '?' + parts.join('&') : '';
  }

  function statusBadge(status, onText, offText) {
    return status === 1
      ? '<span class="zhangjingheng_admin_state zj_on">' + (onText || '正常') + '</span>'
      : '<span class="zhangjingheng_admin_state zj_off">' + (offText || '停用') + '</span>';
  }

  function emptyRow(cols, message) {
    return '<div class="zhangjingheng_admin_trow ' + cols + '"><span>' + esc(message) + '</span></div>';
  }

  /* ============================================================
   * 登录闸门
   * ============================================================ */
  function gateTip(message, ok) {
    var el = yoopu.$('#zjh_gate_tip');
    el.textContent = message || '';
    el.className = 'zjh_gate_tip' + (ok ? ' zj_ok' : '');
  }

  function showGate(message, allowOffline) {
    yoopu.$('#zjh_admin').hidden = true;
    yoopu.$('#zjh_gate').hidden = false;
    gateTip(message || '');
    yoopu.$('#zjh_offline_btn').style.display = allowOffline ? '' : 'none';
  }

  function bindGate() {
    yoopu.$('#zjh_gate_form').addEventListener('submit', function (event) {
      event.preventDefault();
      var account = yoopu.$('#zjh_gate_account').value.trim();
      var password = yoopu.$('#zjh_gate_password').value;
      if (!account || !password) { gateTip('请输入账号和密码'); return; }

      var btn = yoopu.$('#zjh_gate_btn');
      btn.disabled = true;
      btn.textContent = '登录中…';
      gateTip('正在校验管理员身份…', true);

      yoopu.auth.login(account, password).then(function () {
        btn.disabled = false;
        btn.textContent = '登 录';
        if (!yoopu.auth.isAdmin()) {
          yoopu.auth.clear();
          gateTip('该账号不是管理员，请使用管理员账号登录');
          return;
        }
        enterAdmin();
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = '登 录';
        gateTip(err.message || '登录失败，请稍后重试');
      });
    });

    yoopu.$('#zjh_offline_btn').addEventListener('click', function () {
      online = false;
      enterAdmin();
    });
  }

  /* ============================================================
   * 进入后台：加载数据并绑定事件
   * ============================================================ */
  function enterAdmin() {
    var user = yoopu.auth.currentUser();
    yoopu.$('#zjh_gate').hidden = true;
    yoopu.$('#zjh_admin').hidden = false;
    yoopu.$('#zjh_current_user').textContent = user
      ? (user.nickname + ' · ' + (user.role === 'admin' ? '管理员' : '用户'))
      : '离线预览';
    yoopu.$('#zjh_offline_banner').hidden = online;
    /* 离线只读：禁用所有写入口 */
    yoopu.$('#zjh_song_add').disabled = !online;

    if (!bound) {
      bindNav();
      bindSearch();
      bindSongPanel();
      bindUserPanel();
      bindPostPanel();
      bindModal();
      yoopu.$('#zjh_refresh').addEventListener('click', function () {
        loadStats();
        loadPanel(state.panel);
        yoopu.toast('已刷新');
      });
      yoopu.$('#zjh_logout').addEventListener('click', function () {
        yoopu.auth.logout().then(function () {
          showGate('已退出登录');
          yoopu.$('#zjh_gate_password').value = '';
        });
      });
      bound = true;
    }

    if (online) {
      loadStats();
      loadPanel('overview');
    } else {
      loadOffline();
    }
  }

  /* ============================================================
   * 面板切换
   * ============================================================ */
  function bindNav() {
    yoopu.$$('#zhangjingheng_admin_nav .zhangjingheng_admin_nav_item').forEach(function (item) {
      item.addEventListener('click', function () {
        switchPanel(item.dataset.panel);
      });
    });
  }

  function switchPanel(name) {
    state.panel = name;
    Object.keys(PANEL_TITLES).forEach(function (key) {
      yoopu.$('#zhangjingheng_panel_' + key).style.display = key === name ? '' : 'none';
    });
    yoopu.$$('#zhangjingheng_admin_nav .zhangjingheng_admin_nav_item').forEach(function (item) {
      item.classList.toggle('zj_active', item.dataset.panel === name);
    });
    yoopu.$('#zhangjingheng_admin_title').textContent = PANEL_TITLES[name][0];
    yoopu.$('#zhangjingheng_admin_sub').textContent = PANEL_TITLES[name][1];

    if (name !== 'overview') { loadPanel(name); }
    else { loadSongs(); }
  }

  function loadPanel(name) {
    if (name === 'songs') { loadSongs(); }
    else if (name === 'users') { loadUsers(); }
    else if (name === 'posts') { loadPosts(); }
    else if (name === 'beans') { loadBeans(); }
    else { loadSongs(); loadStats(); }
  }

  /* ============================================================
   * 统计卡片与图表
   * ============================================================ */
  function renderStats(cards) {
    lastCards = cards;
    var list = [
      { label: '曲谱总数', value: cards.songs, sub: '下架 ' + cards.songsOffline + ' 首', icon: 'zj-note' },
      { label: '注册用户', value: cards.users, sub: '禁用 ' + cards.usersDisabled + ' 个', icon: 'zj-user' },
      { label: '社区动态', value: cards.posts, sub: '隐藏 ' + cards.postsHidden + ' 条', icon: 'zj-comment' },
      { label: '累计练琴', value: cards.practiceHours + ' 小时', sub: '收藏 ' + cards.favorites + ' 次', icon: 'zj-clock' }
    ];
    yoopu.$('#zhangjingheng_admin_stats').innerHTML = list.map(function (s) {
      return '<div class="zhangjingheng_statcard">' +
        '<div class="zhangjingheng_statcard_top"><span>' + s.label + '</span>' +
        '<span class="zhangjingheng_statcard_icon">' + yoopu.icon(s.icon) + '</span></div>' +
        '<b>' + esc(s.value) + '</b><small>' + esc(s.sub) + '</small></div>';
    }).join('');
  }

  function renderCharts(charts) {
    if (!window.ZJHChart) { return; }
    window.ZJHChart.bar(yoopu.$('#zjh_chart_bar'), charts.topSongs || []);
    window.ZJHChart.line(yoopu.$('#zjh_chart_line'), charts.userTrend || []);
    window.ZJHChart.donut(yoopu.$('#zjh_chart_donut'), charts.typeDist || [], {
      centerValue: lastCards ? lastCards.songs : undefined,
      centerLabel: '上架曲谱'
    });
  }

  function loadStats() {
    if (!online) { return; }
    yoopu.api.request('admin/stats').then(function (data) {
      renderStats(data.cards);
      renderCharts(data.charts);
    }).catch(handleError);
  }

  /* ============================================================
   * 曲谱列表
   * ============================================================ */
  function loadSongs() {
    var q = state.songs;
    if (!online) { renderOfflineSongs(); return; }
    yoopu.api.request('admin/songs' + queryString({
      page: q.page, pageSize: q.pageSize, keyword: q.keyword, status: q.status
    })).then(function (data) {
      q.list = data.list;
      q.total = data.total;
      q.totalPages = data.totalPages;
      renderSongs();
      renderOverview();
      renderPager('songs', 'zjh_song_pager', loadSongs);
    }).catch(handleError);
  }

  function songRow(song) {
    var disabled = online ? '' : ' disabled';
    return '<div class="zhangjingheng_admin_trow zj_cols_song">' +
      '<img class="zhangjingheng_admin_cover" src="' + esc(song.cover) + '" alt="' + esc(song.name) + '封面">' +
      '<div class="zhangjingheng_admin_trow_name"><div><b>' + esc(song.name) + '</b>' +
      '<small>' + esc(song.artist) + ' · ' + esc(song.uploader) + '</small></div></div>' +
      '<span>' + esc((song.types || []).join(' / ')) + '</span>' +
      '<span>' + esc(song.key) + ' · ' + esc(song.tempo) + ' BPM</span>' +
      '<span>' + yoopu.formatCount(song.views) + '</span>' +
      '<span>' + statusBadge(song.status, '上架', '下架') + '</span>' +
      '<div class="zhangjingheng_admin_ops">' +
      '<button data-action="toggle" data-id="' + song.id + '"' + disabled + '>' + (song.status === 1 ? '下架' : '上架') + '</button>' +
      '<button data-action="edit" data-id="' + song.id + '"' + disabled + '>编辑</button>' +
      '<button class="zj_danger" data-action="delete" data-id="' + song.id + '"' + disabled + '>删除</button>' +
      '</div></div>';
  }

  function renderSongs() {
    var q = state.songs;
    yoopu.$('#zhangjingheng_admin_songs').innerHTML =
      (q.list.length ? q.list.map(songRow).join('') : emptyRow('zj_cols_song', '没有匹配的曲谱')) +
      (q.list.length ? '' : '');
    yoopu.$('#zhangjingheng_song_total').textContent = '共 ' + q.total + ' 首';
    yoopu.$$('#zhangjingheng_admin_songs [data-action]').forEach(function (btn) {
      btn.addEventListener('click', function () { onSongAction(btn.dataset.action, Number(btn.dataset.id)); });
    });
  }

  function renderOverview() {
    yoopu.$('#zhangjingheng_overview_songs').innerHTML =
      state.songs.list.slice(0, 6).map(songRow).join('') ||
      emptyRow('zj_cols_song', '暂无曲谱');
    yoopu.$$('#zhangjingheng_overview_songs [data-action]').forEach(function (btn) {
      btn.addEventListener('click', function () { onSongAction(btn.dataset.action, Number(btn.dataset.id)); });
    });
  }

  function findSong(id) {
    return state.songs.list.filter(function (song) { return song.id === id; })[0] || null;
  }

  function onSongAction(action, id) {
    var song = findSong(id);
    if (!song) { return; }

    if (action === 'edit') { openModal(song); return; }

    if (action === 'toggle') {
      var next = song.status === 1 ? 0 : 1;
      yoopu.api.request('admin/songs/' + id + '/status', {
        method: 'PATCH', body: { status: next }
      }).then(function () {
        yoopu.toast(next === 1 ? '曲谱已上架' : '曲谱已下架');
        loadSongs();
        loadStats();
      }).catch(handleError);
      return;
    }

    if (action === 'delete') {
      if (!window.confirm('确定删除《' + song.name + '》吗？删除后不可恢复。')) { return; }
      yoopu.api.request('admin/songs/' + id, { method: 'DELETE' }).then(function () {
        yoopu.toast('曲谱已删除');
        if (state.songs.list.length === 1 && state.songs.page > 1) { state.songs.page -= 1; }
        loadSongs();
        loadStats();
      }).catch(handleError);
    }
  }

  function bindSongPanel() {
    yoopu.$('#zjh_song_add').addEventListener('click', function () { openModal(null); });
    yoopu.$('#zjh_song_status').addEventListener('change', function () {
      state.songs.status = this.value;
      state.songs.page = 1;
      loadSongs();
    });
  }

  /* ============================================================
   * 用户列表
   * ============================================================ */
  function loadUsers() {
    var q = state.users;
    if (!online) { renderOfflineUsers(); return; }
    yoopu.api.request('admin/users' + queryString({
      page: q.page, pageSize: q.pageSize, keyword: q.keyword
    })).then(function (data) {
      q.list = data.list;
      q.total = data.total;
      q.totalPages = data.totalPages;
      renderUsers();
      renderPager('users', 'zjh_user_pager', loadUsers);
    }).catch(handleError);
  }

  function renderUsers() {
    var q = state.users;
    var disabled = online ? '' : ' disabled';
    yoopu.$('#zhangjingheng_admin_users').innerHTML = q.list.length ? q.list.map(function (user) {
      return '<div class="zhangjingheng_admin_trow zj_cols_user">' +
        '<div class="zhangjingheng_admin_trow_name">' +
        '<img class="zhangjingheng_admin_avatar" src="' + esc(user.avatar) + '" alt="' + esc(user.nickname) + '头像">' +
        '<div><b>' + esc(user.nickname) + '</b><small>' + esc(user.account) + ' · ID ' + user.id + '</small></div></div>' +
        '<span>' + esc(user.instrument) + '</span>' +
        '<span>' + yoopu.formatMinutes(user.minutes) + '</span>' +
        '<span>' + statusBadge(user.status, '正常', '已禁用') + '</span>' +
        '<div class="zhangjingheng_admin_ops">' +
        '<button data-user-action="toggle" data-id="' + user.id + '"' + disabled + '>' +
        (user.status === 1 ? '禁用' : '启用') + '</button>' +
        '<button class="zj_danger" data-user-action="delete" data-id="' + user.id + '"' + disabled + '>删除</button>' +
        '</div></div>';
    }).join('') : emptyRow('zj_cols_user', '没有匹配的用户');
    yoopu.$('#zjh_user_total').textContent = '共 ' + q.total + ' 人';

    yoopu.$$('#zhangjingheng_admin_users [data-user-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.dataset.id);
        var user = q.list.filter(function (item) { return item.id === id; })[0];
        if (!user) { return; }

        if (btn.dataset.userAction === 'toggle') {
          var next = user.status === 1 ? 0 : 1;
          yoopu.api.request('admin/users/' + id + '/status', {
            method: 'PATCH', body: { status: next }
          }).then(function () {
            yoopu.toast(next === 1 ? '账号已启用' : '账号已禁用');
            loadUsers();
            loadStats();
          }).catch(handleError);
          return;
        }

        if (!window.confirm('确定删除用户「' + user.nickname + '」吗？')) { return; }
        yoopu.api.request('admin/users/' + id, { method: 'DELETE' }).then(function () {
          yoopu.toast('用户已删除');
          if (q.list.length === 1 && q.page > 1) { q.page -= 1; }
          loadUsers();
          loadStats();
        }).catch(handleError);
      });
    });
  }

  function bindUserPanel() { /* 事件在渲染时逐个绑定 */ }

  /* ============================================================
   * 社区列表
   * ============================================================ */
  function loadPosts() {
    var q = state.posts;
    if (!online) { renderOfflinePosts(); return; }
    yoopu.api.request('admin/posts' + queryString({
      page: q.page, pageSize: q.pageSize, keyword: q.keyword
    })).then(function (data) {
      q.list = data.list;
      q.total = data.total;
      q.totalPages = data.totalPages;
      renderPosts();
      renderPager('posts', 'zjh_post_pager', loadPosts);
    }).catch(handleError);
  }

  function renderPosts() {
    var q = state.posts;
    var disabled = online ? '' : ' disabled';
    yoopu.$('#zhangjingheng_admin_posts').innerHTML = q.list.length ? q.list.map(function (post) {
      return '<div class="zhangjingheng_admin_trow zj_cols_post">' +
        '<span class="zj_ellipsis" style="max-width:320px">' +
        (post.pinned ? '<b style="color:#b5651d">[置顶] </b>' : '') +
        esc(post.content) + '</span>' +
        '<span>' + esc(post.userName) + ' · #' + esc(post.topic) + '</span>' +
        '<span>' + post.likes + '</span>' +
        '<span>' + post.comments + '</span>' +
        '<span>' + fmtTime(post.createdAt) + '</span>' +
        '<div class="zhangjingheng_admin_ops">' +
        '<button data-post-action="toggle" data-id="' + post.id + '"' + disabled + '>' +
        (post.status === 1 ? '隐藏' : '显示') + '</button>' +
        '<button data-post-action="pin" data-id="' + post.id + '"' + disabled + '>' +
        (post.pinned === 1 ? '取消置顶' : '置顶') + '</button>' +
        '<button class="zj_danger" data-post-action="delete" data-id="' + post.id + '"' + disabled + '>删除</button>' +
        '</div></div>';
    }).join('') : emptyRow('zj_cols_post', '没有匹配的动态');
    yoopu.$('#zhangjingheng_post_total').textContent = '共 ' + q.total + ' 条';

    yoopu.$$('#zhangjingheng_admin_posts [data-post-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.dataset.id);
        var post = q.list.filter(function (item) { return item.id === id; })[0];
        if (!post) { return; }
        var action = btn.dataset.postAction;

        if (action === 'delete') {
          if (!window.confirm('确定删除这条动态吗？')) { return; }
          yoopu.api.request('admin/posts/' + id, { method: 'DELETE' }).then(function () {
            yoopu.toast('动态已删除');
            if (q.list.length === 1 && q.page > 1) { q.page -= 1; }
            loadPosts();
            loadStats();
          }).catch(handleError);
          return;
        }

        var body = action === 'pin'
          ? { pinned: post.pinned === 1 ? 0 : 1 }
          : { status: post.status === 1 ? 0 : 1 };
        yoopu.api.request('admin/posts/' + id, { method: 'PATCH', body: body }).then(function () {
          yoopu.toast(action === 'pin'
            ? (body.pinned === 1 ? '已置顶' : '已取消置顶')
            : (body.status === 1 ? '已显示' : '已隐藏'));
          loadPosts();
          loadStats();
        }).catch(handleError);
      });
    });
  }

  function bindPostPanel() { /* 事件在渲染时逐个绑定 */ }

  /* ============================================================
   * 谱豆流水
   * ============================================================ */
  function loadBeans() {
    var q = state.beans;
    if (!online) { renderOfflineBeans(); return; }
    yoopu.api.request('admin/beans' + queryString({ page: q.page, pageSize: q.pageSize }))
      .then(function (data) {
        q.list = data.list;
        q.total = data.total;
        q.totalPages = data.totalPages;
        renderBeans();
        renderPager('beans', 'zjh_bean_pager', loadBeans);
      }).catch(handleError);
  }

  function renderBeans() {
    var q = state.beans;
    yoopu.$('#zhangjingheng_admin_beans').innerHTML = q.list.length ? q.list.map(function (log) {
      return '<div class="zhangjingheng_admin_trow zj_cols_bean">' +
        '<span>' + esc(log.nickname) + '</span>' +
        '<span>' + esc(log.action) + '<small style="display:block;color:#a39a8d;font-size:11px">' +
        fmtTime(log.createdAt) + '</small></span>' +
        '<span style="color:' + (log.amount >= 0 ? '#2e7d32' : '#b52f24') + ';font-weight:700">' +
        (log.amount >= 0 ? '+' : '') + log.amount + '</span>' +
        '<span class="zhangjingheng_admin_state zj_on">' + esc(log.status) + '</span></div>';
    }).join('') : emptyRow('zj_cols_bean', '暂无流水');
    yoopu.$('#zjh_bean_total').textContent = '共 ' + q.total + ' 条';
  }

  /* ============================================================
   * 分页
   * ============================================================ */
  function renderPager(key, elementId, loader) {
    var q = state[key];
    var el = document.getElementById(elementId) || yoopu.$('#' + elementId);
    if (!el) { return; }
    el.innerHTML = '<span>共 ' + q.total + ' 条 · 第 ' + q.page + ' / ' + q.totalPages + ' 页</span>' +
      '<button data-page="prev"' + (q.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<span class="zjh_page_now">' + q.page + '</span>' +
      '<button data-page="next"' + (q.page >= q.totalPages ? ' disabled' : '') + '>下一页</button>';

    yoopu.$$('button[data-page]', el).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.disabled) { return; }
        q.page += btn.dataset.page === 'next' ? 1 : -1;
        loader();
      });
    });
  }

  /* ============================================================
   * 搜索
   * ============================================================ */
  function bindSearch() {
    var timer = null;
    yoopu.$('#zhangjingheng_admin_search_input').addEventListener('input', function () {
      var value = this.value.trim();
      clearTimeout(timer);
      timer = setTimeout(function () {
        ['songs', 'users', 'posts'].forEach(function (key) {
          state[key].keyword = value;
          state[key].page = 1;
        });
        if (state.panel === 'songs') { loadSongs(); }
        else if (state.panel === 'users') { loadUsers(); }
        else if (state.panel === 'posts') { loadPosts(); }
        else { loadSongs(); }
      }, 300);
    });
  }

  /* ============================================================
   * 曲谱弹窗
   * ============================================================ */
  function modalTip(message) {
    yoopu.$('#zjh_modal_tip').textContent = message || '';
  }

  function openModal(song) {
    editingId = song ? song.id : null;
    yoopu.$('#zjh_modal_title').textContent = song ? ('编辑曲谱 · ' + song.name) : '新增曲谱';
    yoopu.$('#zjh_f_name').value = song ? song.name : '';
    yoopu.$('#zjh_f_artist').value = song ? song.artist : '';
    yoopu.$('#zjh_f_album').value = song ? (song.album || '') : '';
    yoopu.$('#zjh_f_types').value = song ? (song.types || []).join(' / ') : '吉他谱 / 弹唱';
    yoopu.$('#zjh_f_key').value = song ? song.key : 'C';
    yoopu.$('#zjh_f_tempo').value = song ? song.tempo : 90;
    yoopu.$('#zjh_f_views').value = song ? song.views : 0;
    yoopu.$('#zjh_f_favors').value = song ? song.favors : 0;
    yoopu.$('#zjh_f_difficulty').value = song ? String(song.difficulty || 1) : '1';
    yoopu.$('#zjh_f_cover').value = song ? song.cover : 'assets/images/cover-1.svg';
    yoopu.$('#zjh_f_uploader').value = song ? song.uploader : '后台运营';
    yoopu.$('#zjh_f_status').value = song ? String(song.status) : '1';
    modalTip('');
    yoopu.$('#zjh_song_modal').hidden = false;
    yoopu.$('#zjh_f_name').focus();
  }

  function closeModal() {
    yoopu.$('#zjh_song_modal').hidden = true;
    editingId = null;
  }

  function bindModal() {
    yoopu.$$('#zjh_song_modal [data-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !yoopu.$('#zjh_song_modal').hidden) { closeModal(); }
    });

    yoopu.$('#zjh_song_form').addEventListener('submit', function (event) {
      event.preventDefault();
      if (!online) { modalTip('离线只读模式：启动后端后才能保存'); return; }
      var name = yoopu.$('#zjh_f_name').value.trim();
      var tempo = Number(yoopu.$('#zjh_f_tempo').value);
      if (!name) { modalTip('曲名不能为空'); return; }
      if (!(tempo >= 40 && tempo <= 220)) { modalTip('拍速需在 40–220 BPM 之间'); return; }

      var body = {
        name: name,
        artist: yoopu.$('#zjh_f_artist').value.trim(),
        album: yoopu.$('#zjh_f_album').value.trim(),
        types: yoopu.$('#zjh_f_types').value,
        key: yoopu.$('#zjh_f_key').value.trim() || 'C',
        tempo: tempo,
        views: Number(yoopu.$('#zjh_f_views').value) || 0,
        favors: Number(yoopu.$('#zjh_f_favors').value) || 0,
        difficulty: Number(yoopu.$('#zjh_f_difficulty').value),
        cover: yoopu.$('#zjh_f_cover').value,
        uploader: yoopu.$('#zjh_f_uploader').value.trim() || '后台运营',
        status: Number(yoopu.$('#zjh_f_status').value)
      };

      var btn = yoopu.$('#zjh_modal_save');
      btn.disabled = true;
      btn.textContent = '保存中…';
      modalTip('');

      var isEdit = !!editingId;
      var request = isEdit
        ? yoopu.api.request('admin/songs/' + editingId, { method: 'PUT', body: body })
        : yoopu.api.request('admin/songs', { method: 'POST', body: body });

      request.then(function () {
        btn.disabled = false;
        btn.textContent = '保存';
        closeModal();
        yoopu.toast(isEdit ? '曲谱已更新' : '曲谱已新增');
        loadSongs();
        loadStats();
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = '保存';
        modalTip(err.message || '保存失败');
      });
    });
  }

  /* ============================================================
   * 离线只读模式：读取本地 JSON 并禁用写操作
   * ============================================================ */
  function loadOffline() {
    Promise.all([
      yoopu.fetchJSON('data/songs.json'),
      yoopu.fetchJSON('data/community.json'),
      yoopu.fetchJSON('data/ranking.json'),
      yoopu.fetchJSON('data/user.json')
    ]).then(function (results) {
      offlineData = {
        songs: results[0].songs,
        posts: results[1].posts,
        ranking: results[2],
        user: results[3]
      };
      renderStats(offlineCards());
      renderCharts(offlineCharts());
      renderOfflineSongs();
      renderOfflineUsers();
      renderOfflinePosts();
      renderOfflineBeans();
    }).catch(function (err) {
      yoopu.toast('本地数据加载失败：' + err.message);
    });
  }

  function offlineCards() {
    var users = offlineData.ranking.practiceUsers || [];
    var minutes = users.reduce(function (sum, u) { return sum + u.minutes; }, 0);
    return {
      songs: offlineData.songs.length, songsOffline: 0,
      users: users.length, usersDisabled: 0,
      posts: offlineData.posts.length, postsHidden: 0,
      favorites: 0, practiceHours: Math.round(minutes / 60)
    };
  }

  function offlineCharts() {
    var songs = offlineData.songs.slice();
    var typeMap = {};
    songs.forEach(function (song) {
      (song.types || []).forEach(function (t) { typeMap[t] = (typeMap[t] || 0) + 1; });
    });
    var trend = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(Date.now() - i * 86400000);
      trend.push({
        label: String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
        weekday: '周' + '日一二三四五六'.charAt(d.getDay()),
        value: 0
      });
    }
    return {
      topSongs: songs.sort(function (a, b) { return b.views - a.views; }).slice(0, 6)
        .map(function (s) { return { label: s.name, value: s.views }; }),
      typeDist: Object.keys(typeMap).map(function (key) { return { label: key, value: typeMap[key] }; }),
      userTrend: trend
    };
  }

  function renderOfflineSongs() {
    var q = state.songs;
    var list = offlineData ? offlineData.songs.filter(function (song) {
      var hitKeyword = !q.keyword || song.name.indexOf(q.keyword) !== -1 || song.artist.indexOf(q.keyword) !== -1;
      return hitKeyword;
    }) : [];
    q.total = list.length;
    q.totalPages = Math.max(1, Math.ceil(list.length / q.pageSize));
    q.list = list.slice((q.page - 1) * q.pageSize, q.page * q.pageSize)
      .map(function (song) { return Object.assign({}, song, { status: 1 }); });
    renderSongs();
    renderOverview();
    renderPager('songs', 'zjh_song_pager', renderOfflineSongs);
  }

  function renderOfflineUsers() {
    var q = state.users;
    var list = (offlineData ? offlineData.ranking.practiceUsers : []).map(function (u, index) {
      return {
        id: index + 1, account: 'practice_' + String(u.rank).padStart(2, '0'),
        nickname: u.name, avatar: u.avatar, instrument: u.instrument,
        minutes: u.minutes, status: 1
      };
    }).filter(function (u) { return !q.keyword || u.nickname.indexOf(q.keyword) !== -1; });
    q.total = list.length;
    q.totalPages = Math.max(1, Math.ceil(list.length / q.pageSize));
    q.list = list.slice((q.page - 1) * q.pageSize, q.page * q.pageSize);
    renderUsers();
    renderPager('users', 'zjh_user_pager', renderOfflineUsers);
  }

  function renderOfflinePosts() {
    var q = state.posts;
    var list = (offlineData ? offlineData.posts : []).map(function (p) {
      return {
        id: p.id, userName: p.user.name, topic: p.topic, content: p.text,
        likes: p.likes, comments: (p.comments || []).length, status: 1, pinned: 0,
        createdAt: p.time
      };
    }).filter(function (p) {
      return !q.keyword || p.content.indexOf(q.keyword) !== -1 || p.userName.indexOf(q.keyword) !== -1;
    });
    q.total = list.length;
    q.totalPages = Math.max(1, Math.ceil(list.length / q.pageSize));
    q.list = list.slice((q.page - 1) * q.pageSize, q.page * q.pageSize);
    renderPosts();
    renderPager('posts', 'zjh_post_pager', renderOfflinePosts);
  }

  function renderOfflineBeans() {
    var q = state.beans;
    var list = (offlineData ? offlineData.user.beansLog : []).map(function (log, index) {
      return {
        id: index + 1, nickname: 'Hengx1ng', action: log.action,
        amount: log.amount, status: '已完成', createdAt: log.date
      };
    });
    q.total = list.length;
    q.totalPages = Math.max(1, Math.ceil(list.length / q.pageSize));
    q.list = list.slice((q.page - 1) * q.pageSize, q.page * q.pageSize);
    renderBeans();
    renderPager('beans', 'zjh_bean_pager', renderOfflineBeans);
  }

  /* ============================================================
   * 统一错误处理
   * ============================================================ */
  function handleError(err) {
    console.error('[后台接口]', err);
    if (err.status === 401 || err.code === 4010) {
      yoopu.auth.clear();
      showGate('登录已失效，请重新登录');
      return;
    }
    if (err.status === 403) {
      showGate('当前账号无管理员权限');
      return;
    }
    yoopu.toast(err.message || '请求失败，请稍后重试');
  }

  /* ============================================================
   * 启动
   * ============================================================ */
  bindGate();
  yoopu.api.probe().then(function (isOnline) {
    online = isOnline;
    if (!online) {
      showGate('未检测到后端服务（8904），可先用离线只读模式预览', true);
      return;
    }
    if (yoopu.auth.isLogged() && yoopu.auth.isAdmin()) {
      enterAdmin();
    } else {
      if (yoopu.auth.isLogged()) { yoopu.auth.clear(); }
      showGate('');
    }
  });
})();
