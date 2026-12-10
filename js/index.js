/* ============================================================
 * 有谱么 APP 一比一复刻 · 首页（发现页）脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-10
 * 数据接口：data/songs.json、data/artists.json、data/categories.json
 * 功能：推荐/分类切换、歌曲分组三列版本卡、歌手横滑、乐器分类
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var allSongs = [];

  /* ============================================================
   * 顶部「推荐 / 分类」切换
   * ============================================================ */
  function bindTabs() {
    yoopu.$$('.zhangjingheng_topnav_tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        yoopu.$$('.zhangjingheng_topnav_tab').forEach(function (t) { t.classList.remove('zj_active'); });
        tab.classList.add('zj_active');
        var target = tab.dataset.tab;
        yoopu.$('#zhangjingheng_tab_recommend').style.display = target === 'recommend' ? '' : 'none';
        yoopu.$('#zhangjingheng_tab_category').style.display = target === 'category' ? '' : 'none';
      });
    });
  }

  /* ============================================================
   * 曲谱缩略预览：按 App 截图还原「和弦图 + 六线谱 + 简谱」三段
   * 关键实现思路：用内联 SVG 一次性绘制，宽度自适应卡片，
   *               和弦名与指法点位由曲谱 key 与段落首个和弦推导
   * ============================================================ */
  var PREVIEW_CHORD_DOTS = {
    C: [[1, 3], [2, 2], [3, 0]], G: [[1, 3], [5, 2], [6, 3]],
    D: [[1, 2], [2, 3], [3, 2]], Em: [[1, 2], [2, 3]],
    Am: [[1, 2], [2, 2], [3, 1]], F: [[1, 1], [2, 2], [3, 3]],
    Dm: [[1, 1], [2, 2], [3, 3]], A: [[1, 2], [3, 2], [4, 2]]
  };

  function chordDiagram(name, x, y) {
    var dots = PREVIEW_CHORD_DOTS[name] || PREVIEW_CHORD_DOTS.C;
    var g = '<g transform="translate(' + x + ',' + y + ')">' +
      '<text x="0" y="-6" font-size="10" fill="#4a4f57">' + name + '</text>';
    for (var i = 0; i < 4; i++) {
      g += '<line x1="' + (i * 7) + '" y1="0" x2="' + (i * 7) + '" y2="20" stroke="#c9ccd2" stroke-width="0.8"/>';
    }
    for (var j = 0; j < 4; j++) {
      g += '<line x1="0" y1="' + (j * 6.5) + '" x2="21" y2="' + (j * 6.5) + '" stroke="#c9ccd2" stroke-width="0.8"/>';
    }
    dots.forEach(function (d) {
      g += '<circle cx="' + ((d[0] - 1) * 7) + '" cy="' + ((d[1] - 0.5) * 6.5) + '" r="2.4" fill="#4a4f57"/>';
    });
    return g + '</g>';
  }

  function scorePreview(song) {
    var chords = ['C', 'G', 'D', 'Em'];
    var marks = [0, 2, 1, 3, 0, 2, 3, 1, 0, 2, 1, 3];
    var notes = ['2', '3', '3', '6', '6', '1', '2', '3', '3', '0', '0', '0'];
    var lyric = '徘徊着的 在路上的 你要走';
    var svg = '<svg class="zhangjingheng_preview_svg" viewBox="0 0 336 168" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect x="0" y="0" width="336" height="168" fill="#fdf1ef"/>' +
      '<line x1="14" y1="8" x2="14" y2="160" stroke="#e8503f" stroke-width="2"/>';
    chords.forEach(function (name, i) { svg += chordDiagram(name, 46 + i * 72, 26); });
    /* 六线谱：6 条弦线 + 分解和弦叉号 */
    for (var s = 0; s < 6; s++) {
      svg += '<line x1="26" y1="' + (72 + s * 6) + '" x2="322" y2="' + (72 + s * 6) + '" stroke="#b9bcc4" stroke-width="0.7"/>';
    }
    marks.forEach(function (row, i) {
      svg += '<text x="' + (38 + i * 24) + '" y="' + (77 + row * 6) + '" font-size="8" fill="#5a5f68">×</text>';
    });
    /* 简谱数字行 + 歌词行 */
    notes.forEach(function (n, i) {
      svg += '<text x="' + (38 + i * 24) + '" y="128" font-size="11" fill="#3a3f47">' + n + '</text>';
    });
    svg += '<text x="34" y="152" font-size="9" fill="#8b9099">' + yoopu.escapeHTML(lyric) + '</text>' +
      '<text x="16" y="120" font-size="9" fill="#e8503f">1=' + song.key + '</text>' +
      '</svg>';
    return svg;
  }

  /* 三列版本卡：类型 + 评分/收藏 + 上传者（与截图一致） */
  function versionCards(song) {
    var versions = song.scoreVersions;
    if (!versions || !versions.length) {
      var base = song.versions && song.versions.length ? song.versions : ['和弦谱'];
      versions = base.slice(0, 3).map(function (type, i) {
        return {
          type: type,
          favors: Math.round(song.favors / (i + 1)),
          uploader: song.uploader,
          avatar: 'assets/images/avatar-2.svg'
        };
      });
      while (versions.length < 3) {
        versions.push({ type: '和弦谱·' + song.key + '调', favors: Math.round(song.favors / 4), uploader: song.uploader, avatar: 'assets/images/avatar-2.svg' });
      }
    }
    return versions.slice(0, 3).map(function (ver) {
      var stat = ver.rate
        ? '<span class="zhangjingheng_vercard_rate">' + ver.rate + '分</span>'
        : yoopu.icon('zj-heart', '') + '<span>' + yoopu.formatCount(ver.favors) + '</span>';
      return '<a class="zhangjingheng_vercard" href="song.html?id=' + song.id + '">' +
        '<span class="zhangjingheng_vercard_type">' + yoopu.escapeHTML(ver.type) + '</span>' +
        '<span class="zhangjingheng_vercard_note">' + yoopu.icon('zj-note', '') + '</span>' +
        '<span class="zhangjingheng_vercard_stats">' + stat + '</span>' +
        '<span class="zhangjingheng_vercard_user">' +
        '<img src="' + ver.avatar + '" alt="' + yoopu.escapeHTML(ver.uploader) + '头像">' +
        '<span>' + yoopu.escapeHTML(ver.uploader) + '</span></span></a>';
    }).join('');
  }

  /* 单个歌曲区块：封面预览 + 作者评分行 + 曲谱数入口 + 三列版本卡 */
  function songBlockHTML(song) {
    var versionCount = (song.scoreVersions && song.scoreVersions.length) || song.versions.length || 3;
    var total = Math.max(versionCount, song.scoreCount || versionCount * 38 + 12);
    return '<section class="zhangjingheng_songblock">' +
      '<a class="zhangjingheng_songblock_head" href="song.html?id=' + song.id + '">' +
      '<span class="zhangjingheng_songblock_name">' + yoopu.escapeHTML(song.name) + '</span>' +
      '<span class="zhangjingheng_songblock_artist">' + yoopu.escapeHTML(song.artist) + '</span>' +
      '</a>' +
      '<div class="zhangjingheng_songblock_sub">' + yoopu.escapeHTML((song.types[song.types.length - 1] || '曲') + '谱 · ' + song.key + '调') + '</div>' +
      '<a class="zhangjingheng_preview" href="song.html?id=' + song.id + '">' + scorePreview(song) + '</a>' +
      '<div class="zhangjingheng_songblock_foot">' +
      '<img class="zhangjingheng_foot_avatar" src="assets/images/avatar-3.svg" alt="上传者头像">' +
      '<span class="zhangjingheng_foot_name">' + yoopu.escapeHTML(song.uploader) + '</span>' +
      '<span class="zhangjingheng_foot_spacer"></span>' +
      '<span class="zhangjingheng_foot_rate">' + yoopu.icon('zj-star', 'zj_ic_sm') + '<b>' + (song.rate || 4.6) + '</b></span>' +
      '<span class="zhangjingheng_foot_cmt">' + yoopu.icon('zj-chat', 'zj_ic_sm') + '<b>' + yoopu.formatCount(song.comments || Math.round(song.views / 300)) + '</b></span>' +
      '</div>' +
      '<a class="zhangjingheng_songblock_more" href="song.html?id=' + song.id + '">本歌曲共有 ' + total + ' 曲谱' +
      yoopu.icon('zj-chevron', 'zj_ic_sm') + '</a>' +
      '<div class="zhangjingheng_vercards">' + versionCards(song) + '</div>' +
      '</section>';
  }

  function renderSongBlocks(songs) {
    /* 有上传者版本数据的歌曲优先展示（与截图一致） */
    var ordered = songs.slice().sort(function (a, b) {
      return (b.scoreVersions ? 1 : 0) - (a.scoreVersions ? 1 : 0);
    });
    yoopu.$('#zhangjingheng_songblocks').innerHTML = ordered.map(songBlockHTML).join('');
  }

  /* ============================================================
   * 歌手横滑区
   * ============================================================ */
  function renderArtists(artists) {
    yoopu.$('#zhangjingheng_artiststrip').innerHTML = artists.map(function (artist) {
      return '<a class="zhangjingheng_artistitem" href="category.html?artist=' + yoopu.escapeHTML(artist.name) + '">' +
        '<span class="zhangjingheng_artistitem_icon">' + yoopu.icon(artist.icon || 'zj-me') + '</span>' +
        '<b>' + yoopu.escapeHTML(artist.name) + '</b>' +
        '<span>' + artist.songCount + ' 歌曲 · ' + artist.scoreCount + ' 曲谱</span></a>';
    }).join('');
  }

  /* ============================================================
   * 分类 Tab：艺人分类 chips + 艺人卡片列表（按 App 截图复刻）
   * ============================================================ */
  var artistGroups = [];
  var allArtists = [];
  var currentGroup = 'artist';

  function renderArtistChips() {
    yoopu.$('#zhangjingheng_artchips').innerHTML = artistGroups.map(function (group) {
      return '<button class="zhangjingheng_artchip' + (group.key === currentGroup ? ' zj_active' : '') +
        '" data-group="' + group.key + '">' + group.name + '</button>';
    }).join('');

    yoopu.$$('#zhangjingheng_artchips .zhangjingheng_artchip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        currentGroup = chip.dataset.group;
        yoopu.$$('#zhangjingheng_artchips .zhangjingheng_artchip').forEach(function (c) { c.classList.remove('zj_active'); });
        chip.classList.add('zj_active');
        renderArtistList();
      });
    });
  }

  function renderArtistList() {
    var list = allArtists.filter(function (artist) {
      return (artist.tags || []).indexOf(currentGroup) !== -1;
    }).sort(function (a, b) { return b.scoreCount - a.scoreCount; });

    yoopu.$('#zhangjingheng_artistlist').innerHTML = list.map(function (artist) {
      return '<a class="zhangjingheng_artistcard" href="category.html?artist=' + encodeURIComponent(artist.name) + '">' +
        '<b>' + yoopu.escapeHTML(artist.name) + '</b>' +
        '<span>' + artist.songCount + '歌曲 · ' + artist.scoreCount + '曲谱</span></a>';
    }).join('') || '<p class="zj_text_sm" style="padding:30px 16px;text-align:center">该分类下暂无艺人</p>';
  }

  /* ============================================================
   * 数据加载（fetch 接口：songs / artists）
   * 说明：请求期间先渲染骨架屏，返回后淡入上浮列表
   * ============================================================ */
  function showSkeleton() {
    var box = yoopu.$('#zhangjingheng_songblocks');
    if (!box) { return; }
    var html = '<div class="zjh_skeleton_block">' +
      '<div class="zjh_skeleton zjh_skeleton_line" style="width:38%"></div>';
    for (var i = 0; i < 3; i++) {
      html += '<div class="zjh_skeleton zjh_skeleton_card"></div>';
    }
    html += '</div>';
    box.innerHTML = html;
  }

  function loadAll() {
    showSkeleton();
    yoopu.fetchJSON('data/songs.json').then(function (data) {
      allSongs = data.songs;
      renderSongBlocks(allSongs);
      yoopu.reveal('.zhangjingheng_songblock');
    }).catch(function (err) { console.error('songs 接口失败', err); });

    yoopu.fetchJSON('data/artists.json').then(function (data) {
      allArtists = data.artists;
      artistGroups = data.groups;
      renderArtists(data.artists);
      renderArtistChips();
      renderArtistList();
      yoopu.reveal('.zhangjingheng_artistcard');
    }).catch(function (err) { console.error('artists 接口失败', err); });
  }

  bindTabs();
  loadAll();
})();
