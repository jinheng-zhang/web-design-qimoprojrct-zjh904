/* ============================================================
 * 有谱么 APP 一比一复刻 · 搜索页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-10
 * 数据接口：data/songs.json（曲名/歌手实时模糊检索）
 * 功能：搜索历史（本地存储）、热门搜索、输入防抖实时结果
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var allSongs = [];
  var hotSearch = [];
  var debounceTimer = null;

  /* 历史记录读写 */
  function getHistory() { return yoopu.store.get('searchHistory', []); }

  function saveHistory(keyword) {
    if (!keyword) { return; }
    var history = getHistory().filter(function (k) { return k !== keyword; });
    history.unshift(keyword);
    yoopu.store.set('searchHistory', history.slice(0, 10));
    renderHistory();
  }

  function chipHTML(keyword) {
    return '<button class="zhangjingheng_hotchip" data-keyword="' + yoopu.escapeHTML(keyword) + '">' + yoopu.escapeHTML(keyword) + '</button>';
  }

  function renderHistory() {
    var history = getHistory();
    yoopu.$('#zhangjingheng_history_sec').style.display = history.length ? '' : 'none';
    yoopu.$('#zhangjingheng_history_list').innerHTML = history.map(chipHTML).join('');
    bindKeywordChips(yoopu.$$('#zhangjingheng_history_list .zhangjingheng_hotchip'));
  }

  function renderHot() {
    yoopu.$('#zhangjingheng_hot_list').innerHTML = hotSearch.map(chipHTML).join('');
    bindKeywordChips(yoopu.$$('#zhangjingheng_hot_list .zhangjingheng_hotchip'));
  }

  function bindKeywordChips(chips) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        yoopu.$('#zhangjingheng_search_input').value = chip.dataset.keyword;
        doSearch(chip.dataset.keyword);
      });
    });
  }

  /* 本地过滤：接口不可用（静态托管 / file://）时的降级方案 */
  function localSearch(keyword) {
    var lower = keyword.toLowerCase();
    return allSongs.filter(function (song) {
      return song.name.toLowerCase().indexOf(lower) !== -1 ||
        song.artist.toLowerCase().indexOf(lower) !== -1 ||
        song.types.some(function (t) { return t.toLowerCase().indexOf(lower) !== -1; });
    });
  }

  function paintResult(list, keyword, total) {
    yoopu.$('#zhangjingheng_search_discover').style.display = 'none';
    yoopu.$('#zhangjingheng_result_sec').style.display = '';
    yoopu.$('#zhangjingheng_result_count').textContent = '共 ' + total + ' 首';
    yoopu.$('#zhangjingheng_result_list').innerHTML = list.length
      ? list.map(function (song) { return yoopu.songRowHTML(song, keyword); }).join('')
      : '<div class="zj_empty">' + yoopu.icon('zj-search') + '<p>没有找到「' + yoopu.escapeHTML(keyword) + '」相关曲谱</p><p class="zj_text_sm">换个关键词试试，或去社区求谱</p></div>';
    yoopu.reveal('.zhangjingheng_search_item');
  }

  /* ============================================================
   * 搜索执行：优先调用后端 GET /api/search（指导书要求的搜索接口），
   * 接口不可用时回退本地 JSON 过滤，两种路径结果结构一致
   * ============================================================ */
  function doSearch(keyword) {
    keyword = (keyword || '').trim();
    if (!keyword) {
      yoopu.$('#zhangjingheng_search_discover').style.display = '';
      yoopu.$('#zhangjingheng_result_sec').style.display = 'none';
      return;
    }

    if (!yoopu.api.isOnline()) {
      var matched = localSearch(keyword);
      paintResult(matched, keyword, matched.length);
      return;
    }

    yoopu.api.request('search?kw=' + encodeURIComponent(keyword) + '&page=1&pageSize=30')
      .then(function (data) {
        paintResult(data.songs || [], keyword, data.total || 0);
      })
      .catch(function (err) {
        console.warn('[搜索接口降级] ' + err.message);
        var matched = localSearch(keyword);
        paintResult(matched, keyword, matched.length);
      });
  }

  function bindInput() {
    var input = yoopu.$('#zhangjingheng_search_input');
    input.addEventListener('input', function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () { doSearch(input.value); }, 200);
    });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') { saveHistory(input.value.trim()); }
    });
    var cancel = yoopu.$('#zhangjingheng_search_cancel');
    if (cancel) {
      cancel.addEventListener('click', function () {
        if (history.length > 1) { history.back(); } else { location.href = 'index.html'; }
      });
    }
    yoopu.$('#zhangjingheng_history_clear').addEventListener('click', function () {
      yoopu.store.set('searchHistory', []);
      renderHistory();
      yoopu.toast('搜索历史已清空');
    });
  }

  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  bindInput();

  yoopu.fetchJSON('data/songs.json').then(function (data) {
    allSongs = data.songs;
    hotSearch = data.hotSearch || [];
    renderHot();
    renderHistory();

    /* 支持从其他页面带关键词进入，如 search.html?kw=赵雷 */
    var initKw = new URLSearchParams(location.search).get('kw');
    if (initKw) {
      yoopu.$('#zhangjingheng_search_input').value = initKw;
      doSearch(initKw);
      return;
    }

    /* 进入页面自动聚焦搜索框 */
    yoopu.$('#zhangjingheng_search_input').focus();
  }).catch(function (err) {
    console.error('songs 接口失败', err);
  });
})();
