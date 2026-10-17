/* ============================================================
 * 有谱么 APP 一比一复刻 · 曲谱分类页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/categories.json、data/songs.json
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var allSongs = [];
  var allTypes = [];
  var currentType = 'all';

  /* 类型映射：分类页筛选项对应曲谱 types 字段 */
  var TYPE_ALIAS = {
    guitar: '吉他谱', ukulele: '尤克里里谱', piano: '钢琴谱', simple: '简谱',
    finger: '指弹谱', sing: '弹唱谱', bass: '贝斯谱', drum: '鼓谱', folk: '民乐谱'
  };

  function renderChips() {
    var html = '<button class="zj_chip zj_active" data-type="all">全部</button>';
    allTypes.forEach(function (type) {
      html += '<button class="zj_chip" data-type="' + type.id + '">' + yoopu.escapeHTML(type.name) + '</button>';
    });
    yoopu.$('#zhangjingheng_type_chips').innerHTML = html;
    yoopu.$$('#zhangjingheng_type_chips .zj_chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        yoopu.$$('#zhangjingheng_type_chips .zj_chip').forEach(function (c) { c.classList.remove('zj_active'); });
        chip.classList.add('zj_active');
        currentType = chip.dataset.type;
        renderSongList();
      });
    });
  }

  function renderSongList() {
    var list = currentType === 'all'
      ? allSongs
      : allSongs.filter(function (song) { return song.types.indexOf(TYPE_ALIAS[currentType] || '') !== -1; });
    yoopu.$('#zhangjingheng_song_list').innerHTML = list.length
      ? list.map(function (song) { return yoopu.songRowHTML(song); }).join('')
      : '<div class="zj_empty">' + yoopu.icon('zj-search') + '<p>该分类下暂无曲谱</p></div>';
  }

  /* 和弦查询：本地 SVG 指板图 */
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

  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  yoopu.$('#zhangjingheng_btn_search').addEventListener('click', function () {
    location.href = 'search.html';
  });

  /* 支持从首页带 type 参数进入 */
  var initType = new URLSearchParams(location.search).get('type');

  Promise.all([
    yoopu.fetchJSON('data/categories.json'),
    yoopu.fetchJSON('data/songs.json')
  ]).then(function (results) {
    allTypes = results[0].instruments;
    allSongs = results[1].songs;
    renderChips();
    renderChords(results[0].chords);
    if (initType) {
      var chip = yoopu.$('#zhangjingheng_type_chips .zj_chip[data-type="' + initType + '"]');
      if (chip) { chip.click(); }
    } else {
      renderSongList();
    }
  }).catch(function (err) {
    console.error('接口加载失败', err);
    yoopu.$('#zhangjingheng_song_list').innerHTML =
      '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>';
  });
})();
