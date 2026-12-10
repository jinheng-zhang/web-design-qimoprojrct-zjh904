/* ============================================================
 * 有谱么 APP 一比一复刻 · 我的收藏页脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 数据接口：data/songs.json、data/user.json、data/practice.json + 本地收藏/浏览记录
 * 功能：今日练琴圆环、本月坚持天数、曲谱/谱单/最近浏览、更多操作面板、排序、下拉刷新
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var allSongs = [];
  var userData = null;
  var practice = null;
  var currentTab = 'score';
  var sortAsc = false;

  /* 首次访问 seeding：与截图一致的默认收藏（成都 / 鼓楼 / 理想 / 董小姐） */
  function seedDefaults() {
    if (yoopu.store.get('favorites', null) === null) {
      yoopu.store.set('favorites', [4, 16, 7, 8]);
    }
    if (yoopu.store.get('recentViews', null) === null) {
      yoopu.store.set('recentViews', [13, 14, 1, 2]);
    }
  }

  function getFavorites() { return yoopu.store.get('favorites', []); }
  function getRecentViews() { return yoopu.store.get('recentViews', []); }

  /* ============================================================
   * 练琴统计：今日分钟圆环 + 本月坚持天数
   * ============================================================ */
  function renderPractice() {
    var todayMin = (practice && practice.todayMinutes) || 0;
    var sessionMin = Math.floor(yoopu.store.get('practiceSeconds', 0) / 60);
    var totalMin = todayMin + sessionMin;
    yoopu.$('#zhangjingheng_ring_min').textContent = totalMin;

    /* 圆环按「今日目标」显示进度；0 分钟时不显示圆点 */
    var circumference = 2 * Math.PI * 56;
    var goal = (practice && practice.goalMinutes) || 10;
    var ratio = Math.min(totalMin / goal, 1);
    var ring = yoopu.$('#zhangjingheng_ring_fill');
    ring.style.strokeDashoffset = circumference * (1 - ratio);
    ring.style.opacity = ratio > 0 ? '1' : '0';

    yoopu.$('#zhangjingheng_month_days').textContent = (practice && practice.monthDays) || 0;
  }

  /* ============================================================
   * 列表渲染（纯文字行：曲名 + 歌手·谱型·调 | 上传者，对齐参考图 2）
   * ============================================================ */
  function emptyHTML(title, desc) {
    return '<div class="zj_empty">' + yoopu.icon('zj-collect') +
      '<p>' + title + '</p><p class="zj_text_sm">' + desc + '</p></div>';
  }

  function rowHTML(song) {
    var type = song.types[1] ? song.types[1] + '谱' : (song.types[0] || '吉他谱');
    var meta = song.artist + ' · ' + type + ' · ' + song.key + '调 | ' + (song.uploader || '谱友');
    return '<div class="zhangjingheng_favrow">' +
      '<a href="song.html?id=' + song.id + '" class="zj_flex1">' +
      '<span class="zhangjingheng_favrow_title">' + yoopu.escapeHTML(song.name) + '</span>' +
      '<span class="zhangjingheng_favrow_meta">' + yoopu.escapeHTML(meta) + '</span></a>' +
      '<button class="zhangjingheng_favrow_more" data-more="' + song.id + '" aria-label="更多">' +
      yoopu.icon('zj-more', 'zj_ic_sm') + '</button>' +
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
    yoopu.reveal('#zhangjingheng_fav_list > *');
    yoopu.$$('#zhangjingheng_fav_list [data-more]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openSheet(parseInt(btn.dataset.more, 10));
      });
    });
  }

  /* ============================================================
   * 底部动作面板：查看曲谱 / 移出收藏夹
   * ============================================================ */
  function openSheet(songId) {
    var song = allSongs.filter(function (item) { return item.id === songId; })[0];
    if (!song) { return; }

    var phone = yoopu.$('.zhangjingheng_phone');
    var mask = document.createElement('div');
    mask.className = 'zhangjingheng_mask';
    var sheet = document.createElement('div');
    sheet.className = 'zhangjingheng_sheet';
    sheet.innerHTML = '<div class="zhangjingheng_sheet_grip"></div>' +
      '<div class="zhangjingheng_sheet_title">' + yoopu.escapeHTML(song.name) + '</div>' +
      '<button class="zhangjingheng_sheet_item" data-act="open">查看曲谱</button>' +
      (currentTab === 'score'
        ? '<button class="zhangjingheng_sheet_item zj_danger" data-act="remove">移出收藏夹</button>'
        : '<button class="zhangjingheng_sheet_item zj_danger" data-act="clear">删除浏览记录</button>') +
      '<button class="zhangjingheng_sheet_item" data-act="cancel">取消</button>';

    phone.appendChild(mask);
    phone.appendChild(sheet);
    requestAnimationFrame(function () {
      mask.classList.add('zj_show');
      sheet.classList.add('zj_show');
    });

    function close() {
      mask.classList.remove('zj_show');
      sheet.classList.remove('zj_show');
      setTimeout(function () { mask.remove(); sheet.remove(); }, 260);
    }

    mask.addEventListener('click', close);

    sheet.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-act]');
      if (!btn) { return; }
      var act = btn.dataset.act;
      close();
      if (act === 'open') {
        location.href = 'song.html?id=' + song.id;
      } else if (act === 'remove') {
        yoopu.store.set('favorites', getFavorites().filter(function (id) { return id !== song.id; }));
        yoopu.toast('已移出收藏夹');
        renderList();
      } else if (act === 'clear') {
        yoopu.store.set('recentViews', getRecentViews().filter(function (id) { return id !== song.id; }));
        yoopu.toast('已删除该条浏览记录');
        renderList();
      }
    });
  }

  /* ============================================================
   * 选项卡 / 排序 / 下拉刷新 / 新建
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
          tip.textContent = 'vvv 下拉刷新 vvv';
          loadData();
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

  /* ============================================================
   * 数据加载
   * ============================================================ */
  function loadData() {
    return Promise.all([
      yoopu.fetchJSON('data/songs.json'),
      yoopu.fetchJSON('data/user.json'),
      yoopu.fetchJSON('data/practice.json')
    ]).then(function (results) {
      allSongs = results[0].songs;
      userData = results[1];
      practice = results[2];
      renderPractice();
      renderList();
    }).catch(function (err) {
      console.error('接口加载失败', err);
      yoopu.$('#zhangjingheng_fav_list').innerHTML =
        '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>';
    });
  }

  bindTabs();
  bindSort();
  bindRefresh();
  bindAdd();
  seedDefaults();
  loadData();
})();
