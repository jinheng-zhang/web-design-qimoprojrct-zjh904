/* ============================================================
 * 有谱么 APP 一比一复刻 · 首页（发现页）脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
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
   * 歌曲分组区块：歌名 + 曲谱数 + 歌手 + 三列版本卡
   * scoreVersions 为截图中的上传者数据；无则按 versions 合成
   * ============================================================ */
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

  function renderSongBlocks(songs) {
    /* 有上传者版本数据的歌曲优先展示（与截图一致） */
    var ordered = songs.slice().sort(function (a, b) {
      return (b.scoreVersions ? 1 : 0) - (a.scoreVersions ? 1 : 0);
    });
    yoopu.$('#zhangjingheng_songblocks').innerHTML = ordered.map(function (song) {
      var count = (song.scoreVersions && song.scoreVersions.length) || 3;
      return '<section class="zhangjingheng_songblock">' +
        '<div class="zhangjingheng_songblock_head">' +
        '<a href="song.html?id=' + song.id + '"><span class="zhangjingheng_songblock_name">' + yoopu.escapeHTML(song.name) + '</span></a>' +
        '<span class="zhangjingheng_songblock_count">' + count + ' 个曲谱</span>' +
        '<span class="zhangjingheng_songblock_arrow">' + yoopu.icon('zj-chevron', 'zj_ic_sm') + '</span>' +
        '</div>' +
        '<div class="zhangjingheng_songblock_artist">' + yoopu.escapeHTML(song.artist) + '</div>' +
        '<div class="zhangjingheng_vercards">' + versionCards(song) + '</div>' +
        '</section>';
    }).join('');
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
