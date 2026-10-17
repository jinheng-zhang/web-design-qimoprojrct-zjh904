/* ============================================================
 * 有谱么 APP 一比一复刻 · 我的收藏页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/songs.json + 本地收藏记录（localStorage）
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var allSongs = [];
  var manageMode = false;

  function getFavorites() { return yoopu.store.get('favorites', []); }

  function renderList() {
    var favIds = getFavorites();
    var list = allSongs.filter(function (song) { return favIds.indexOf(song.id) !== -1; });

    if (!list.length) {
      yoopu.$('#zhangjingheng_fav_list').innerHTML =
        '<div class="zj_empty">' + yoopu.icon('zj-heart') +
        '<p>收藏夹还是空的</p><p class="zj_text_sm">去发现页逛逛，把喜欢的谱子收进来</p>' +
        '<p style="margin-top:14px"><a class="zj_btn" href="index.html">去发现页</a></p></div>';
      return;
    }

    yoopu.$('#zhangjingheng_fav_list').innerHTML = list.map(function (song) {
      return '<div class="zhangjingheng_favitem">' +
        '<a href="song.html?id=' + song.id + '" class="zj_row zj_flex1" style="gap:12px">' +
        '<img src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
        '<div class="zj_flex1">' +
        '<div class="zj_ellipsis" style="font-size:15px;font-weight:600">' + yoopu.escapeHTML(song.name) + '</div>' +
        '<div class="zj_text_sm zj_ellipsis">' + yoopu.escapeHTML(song.artist) + ' · 原调 ' + song.key + '</div>' +
        '<div class="zj_text_sm">' + yoopu.formatCount(song.views) + '人弹过</div>' +
        '</div></a>' +
        (manageMode
          ? '<button class="zhangjingheng_favitem_remove" data-remove="' + song.id + '">' + yoopu.icon('zj-trash') + '</button>'
          : '<span class="zj_listrow_arrow">' + yoopu.icon('zj-chevron', 'zj_ic_sm') + '</span>') +
        '</div>';
    }).join('');

    yoopu.$$('#zhangjingheng_fav_list [data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(btn.dataset.remove, 10);
        yoopu.store.set('favorites', getFavorites().filter(function (fid) { return fid !== id; }));
        yoopu.toast('已移出收藏夹');
        renderList();
      });
    });
  }

  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  yoopu.$('#zhangjingheng_btn_manage').addEventListener('click', function () {
    manageMode = !manageMode;
    yoopu.$('#zhangjingheng_manage_text').textContent = manageMode ? '完成' : '管理';
    renderList();
  });

  yoopu.fetchJSON('data/songs.json').then(function (data) {
    allSongs = data.songs;
    renderList();
  }).catch(function (err) {
    console.error('songs 接口失败', err);
    yoopu.$('#zhangjingheng_fav_list').innerHTML =
      '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>';
  });
})();
