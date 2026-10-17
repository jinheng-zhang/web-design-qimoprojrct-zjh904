/* ============================================================
 * 有谱么 APP 一比一复刻 · 我的收藏页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/songs.json、data/user.json + 本地收藏/浏览记录
 * 功能：练琴统计圆环、曲谱/谱单/最近浏览、管理删除、排序、下拉刷新
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var allSongs = [];
  var userData = null;
  var manageMode = false;
  var currentTab = 'score';
  var sortAsc = false;

  /* 首次访问 seeding：与截图一致的默认收藏 */
  function seedDefaults() {
    if (yoopu.store.get('favorites', null) === null) {
      yoopu.store.set('favorites', [16, 15, 4]);
    }
    if (yoopu.store.get('recentViews', null) === null) {
      yoopu.store.set('recentViews', [13, 14, 1, 2]);
    }
  }

  function getFavorites() { return yoopu.store.get('favorites', []); }
  function getRecentViews() { return yoopu.store.get('recentViews', []); }

  /* ============================================================
   * 练琴统计：本周分钟圆环 + 本月天数
   * ============================================================ */
  function renderPractice() {
    var logs = (userData && userData.practiceLog) || [];
    var weekMin = logs.reduce(function (sum, log) { return sum + log.minutes; }, 0);
    var sessionMin = Math.floor(yoopu.store.get('practiceSeconds', 0) / 60);
    var totalMin = weekMin + sessionMin;
    yoopu.$('#zhangjingheng_ring_min').textContent = totalMin;

    /* 圆环：按每周目标 300 分钟计算比例 */
    var circumference = 2 * Math.PI * 40;
    var ratio = Math.min(totalMin / 300, 1);
    var ring = yoopu.$('#zhangjingheng_ring_fill');
    ring.style.strokeDashoffset = circumference * (1 - ratio);

    var days = new Set(logs.map(function (log) { return log.date; })).size;
    yoopu.$('#zhangjingheng_month_days').textContent = days;
    yoopu.$('#zhangjingheng_month_min').textContent = '累计 ' + weekMin + ' 分钟';
  }

  /* ============================================================
   * 列表渲染
   * ============================================================ */
  function emptyHTML(title, desc) {
    return '<div class="zj_empty">' + yoopu.icon('zj-collect') +
      '<p>' + title + '</p><p class="zj_text_sm">' + desc + '</p></div>';
  }

  function rowHTML(song) {
    return '<div class="zhangjingheng_favrow">' +
      '<a href="song.html?id=' + song.id + '" class="zj_row zj_flex1" style="gap:12px">' +
      '<img class="zhangjingheng_favrow_cover" src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
      '<span class="zj_flex1">' +
      '<span class="zhangjingheng_favrow_title" style="display:block">' + yoopu.escapeHTML(song.name) + '</span>' +
      '<span class="zhangjingheng_favrow_artist" style="display:block">' + yoopu.escapeHTML(song.artist) + '</span>' +
      '<span class="zhangjingheng_favrow_meta" style="display:block">' + yoopu.formatCount(song.views) + '人弹过 · 原调 ' + yoopu.escapeHTML(song.key) + '</span>' +
      '</span></a>' +
      (manageMode && currentTab === 'score'
        ? '<button class="zhangjingheng_favrow_more" data-remove="' + song.id + '" aria-label="移除">' + yoopu.icon('zj-trash', 'zj_ic_sm') + '</button>'
        : '<button class="zhangjingheng_favrow_more" aria-label="更多">' + yoopu.icon('zj-more', 'zj_ic_sm') + '</button>') +
      '</div>';
  }

  function songsByIds(ids) {
    return ids.map(function (id) {
      return allSongs.filter(function (song) { return song.id === id; })[0];
    }).filter(Boolean);
  }

  function renderList() {
    var box = yoopu.$('#zhangjingheng_fav_list');
    var list = [];

    if (currentTab === 'score') {
      list = songsByIds(getFavorites());
    } else if (currentTab === 'recent') {
      list = songsByIds(getRecentViews());
    } else {
      box.innerHTML = emptyHTML('还没有创建谱单', '点击右下角 + 创建你的第一个谱单');
      return;
    }

    if (!list.length) {
      box.innerHTML = currentTab === 'score'
        ? emptyHTML('收藏夹还是空的', '去发现页逛逛，把喜欢的谱子收进来')
        : emptyHTML('暂无浏览记录', '去看几份曲谱，这里会留下足迹');
      return;
    }

    if (sortAsc) {
      list = list.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'zh'); });
    }

    box.innerHTML = list.map(rowHTML).join('');

    yoopu.$$('#zhangjingheng_fav_list [data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(btn.dataset.remove, 10);
        yoopu.store.set('favorites', getFavorites().filter(function (fid) { return fid !== id; }));
        yoopu.toast('已移出收藏夹');
        renderList();
      });
    });

    yoopu.$$('#zhangjingheng_fav_list .zhangjingheng_favrow_more:not([data-remove])').forEach(function (btn) {
      btn.addEventListener('click', function () {
        yoopu.toast('长按可管理曲谱（演示）');
      });
    });
  }

  /* ============================================================
   * 选项卡 / 管理 / 排序 / 下拉刷新
   * ============================================================ */
  function bindTabs() {
    yoopu.$$('.zhangjingheng_favtab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        yoopu.$$('.zhangjingheng_favtab').forEach(function (t) { t.classList.remove('zj_active'); });
        tab.classList.add('zj_active');
        currentTab = tab.dataset.favtab;
        renderList();
      });
    });
  }

  function bindManage() {
    yoopu.$('#zhangjingheng_btn_manage').addEventListener('click', function () {
      manageMode = !manageMode;
      yoopu.$('#zhangjingheng_manage_text').textContent = manageMode ? '完成' : '管理';
      renderList();
    });
  }

  function bindSort() {
    yoopu.$('#zhangjingheng_fav_sort').addEventListener('click', function () {
      sortAsc = !sortAsc;
      yoopu.toast(sortAsc ? '按歌名 A-Z 排序' : '按收藏时间排序');
      renderList();
    });
  }

  function bindRefresh() {
    var page = yoopu.$('#zhangjingheng_fav_page');
    var tip = yoopu.$('#zhangjingheng_refresh_tip');
    var startY = 0;
    page.addEventListener('touchstart', function (event) {
      if (page.scrollTop <= 0) { startY = event.touches[0].clientY; }
    }, { passive: true });
    page.addEventListener('touchmove', function (event) {
      if (startY && event.touches[0].clientY - startY > 60 && page.scrollTop <= 0) {
        tip.textContent = '释放刷新';
      }
    }, { passive: true });
    page.addEventListener('touchend', function () {
      if (tip.textContent === '释放刷新') {
        tip.textContent = '刷新中…';
        setTimeout(function () {
          tip.textContent = '下拉刷新';
          renderList();
          renderPractice();
          yoopu.toast('已刷新');
        }, 600);
      }
      startY = 0;
    }, { passive: true });
  }

  function bindAdd() {
    yoopu.$('#zhangjingheng_fav_add').addEventListener('click', function () {
      yoopu.toast('新建谱单 / 导入曲谱（演示）');
    });
  }

  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  bindTabs();
  bindManage();
  bindSort();
  bindRefresh();
  bindAdd();
  seedDefaults();

  Promise.all([
    yoopu.fetchJSON('data/songs.json'),
    yoopu.fetchJSON('data/user.json')
  ]).then(function (results) {
    allSongs = results[0].songs;
    userData = results[1];
    renderPractice();
    renderList();
  }).catch(function (err) {
    console.error('接口加载失败', err);
    yoopu.$('#zhangjingheng_fav_list').innerHTML =
      '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>';
  });
})();
