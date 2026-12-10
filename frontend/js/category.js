/* ============================================================
 * 有谱么 APP 一比一复刻 · 曲谱分类页脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 数据接口：data/artists.json（艺人 + 分类）、data/songs.json、data/categories.json
 * 功能：艺人分类 chips 切换、艺人卡片流、按艺人筛选曲谱、和弦指法查询
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var allArtists = [];
  var artistGroups = [];
  var allSongs = [];
  var allChords = [];
  var currentGroup = 'artist';
  var viewArtist = null;   /* 非空表示进入「某位歌手的曲谱」视图 */

  /* ============================================================
   * 分类 chips：艺人 / 热门 / 新手 / 指弹 / 古典 / 古风
   * ============================================================ */
  function renderChips() {
    yoopu.$('#zhangjingheng_artchips').innerHTML = artistGroups.map(function (group) {
      return '<button class="zhangjingheng_artchip' + (group.key === currentGroup ? ' zj_active' : '') +
        '" data-group="' + group.key + '">' + yoopu.escapeHTML(group.name) + '</button>';
    }).join('');

    yoopu.$$('#zhangjingheng_artchips .zhangjingheng_artchip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        currentGroup = chip.dataset.group;
        viewArtist = null;
        yoopu.$$('#zhangjingheng_artchips .zhangjingheng_artchip').forEach(function (c) { c.classList.remove('zj_active'); });
        chip.classList.add('zj_active');
        paintList();
      });
    });
  }

  /* ============================================================
   * 艺人卡片流：姓名 + 歌曲数 · 曲谱数
   * ============================================================ */
  function renderArtistList() {
    var list = allArtists.filter(function (artist) {
      return (artist.tags || []).indexOf(currentGroup) !== -1;
    }).sort(function (a, b) { return b.scoreCount - a.scoreCount; });

    yoopu.$('#zhangjingheng_artistlist').innerHTML = list.map(function (artist) {
      return '<a class="zhangjingheng_artistcard" href="search.html?kw=' + encodeURIComponent(artist.name) + '">' +
        '<b>' + yoopu.escapeHTML(artist.name) + '</b>' +
        '<span>' + artist.songCount + '歌曲 · ' + artist.scoreCount + '曲谱</span></a>';
    }).join('') || '<p class="zj_text_sm" style="padding:30px 16px;text-align:center">该分类下暂无艺人</p>';
  }

  /* ============================================================
   * 按歌手筛选曲谱（首页「热门歌手」跳转后进入）
   * ============================================================ */
  function renderSongList(artistName) {
    var list = allSongs.filter(function (song) { return song.artist === artistName; });
    var head = '<div class="zhangjingheng_section_head" style="padding:2px 0 6px">' +
      '<h2 class="zhangjingheng_section_title">' + yoopu.escapeHTML(artistName) + ' · 曲谱</h2>' +
      '<span class="zj_text_sm">共 ' + list.length + ' 首</span></div>';

    yoopu.$('#zhangjingheng_artistlist').innerHTML = head + (list.length
      ? list.map(function (song) { return yoopu.songRowHTML(song); }).join('')
      : '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>这位歌手暂无曲谱</p></div>');
  }

  function paintList() {
    if (viewArtist) { renderSongList(viewArtist); } else { renderArtistList(); }
  }

  /* ============================================================
   * 和弦查询：本地 SVG 指板图
   * ============================================================ */
  function renderChords(chords) {
    yoopu.$('#zhangjingheng_chord_grid').innerHTML = chords.map(function (chord) {
      var shape = yoopu.CHORD_SHAPES[chord.name] || chord.fingering;
      return '<button class="zhangjingheng_chordcard" data-chord="' + yoopu.escapeHTML(chord.name) + '">' +
        '<h5>' + yoopu.escapeHTML(chord.name) + '</h5>' +
        yoopu.chordDiagramHTML(shape, 40) +
        '<p>指法 ' + yoopu.escapeHTML(chord.fingering) + '</p></button>';
    }).join('');
    yoopu.$$('#zhangjingheng_chord_grid .zhangjingheng_chordcard').forEach(function (card) {
      card.addEventListener('click', function () {
        yoopu.toast(card.dataset.chord + ' 和弦：右手依次弹响六根弦');
      });
    });
  }

  /* ============================================================
   * 数据加载
   * ============================================================ */
  var initArtist = new URLSearchParams(location.search).get('artist');

  Promise.all([
    yoopu.fetchJSON('data/artists.json'),
    yoopu.fetchJSON('data/categories.json'),
    yoopu.fetchJSON('data/songs.json')
  ]).then(function (results) {
    allArtists = results[0].artists;
    artistGroups = results[0].groups;
    allChords = results[1].chords;
    allSongs = results[2].songs;

    if (initArtist) { viewArtist = initArtist; }
    renderChips();
    paintList();
    renderChords(allChords);
  }).catch(function (err) {
    console.error('接口加载失败', err);
    yoopu.$('#zhangjingheng_artistlist').innerHTML =
      '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>';
  });
})();
