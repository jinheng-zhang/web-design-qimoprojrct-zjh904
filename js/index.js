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
   * 乐器分类九宫格（分类 Tab）
   * ============================================================ */
  function renderCategories(categories) {
    yoopu.$('#zhangjingheng_catgrid').innerHTML = categories.map(function (cat) {
      return '<a class="zhangjingheng_catgrid_item" href="category.html?type=' + cat.id + '">' +
        '<i>' + yoopu.icon(cat.icon, 'zj_ic_lg') + '</i>' +
        '<span>' + yoopu.escapeHTML(cat.name) + '</span>' +
        '<span>' + yoopu.formatCount(cat.count) + ' 首</span></a>';
    }).join('');
  }

  /* ============================================================
   * 数据加载（3 处 fetch 接口）
   * ============================================================ */
  function loadAll() {
    yoopu.fetchJSON('data/songs.json').then(function (data) {
      allSongs = data.songs;
      renderSongBlocks(allSongs);
    }).catch(function (err) { console.error('songs 接口失败', err); });

    yoopu.fetchJSON('data/artists.json').then(function (data) {
      renderArtists(data.artists);
    }).catch(function (err) { console.error('artists 接口失败', err); });

    yoopu.fetchJSON('data/categories.json').then(function (data) {
      renderCategories(data.instruments);
    }).catch(function (err) { console.error('categories 接口失败', err); });
  }

  bindTabs();
  loadAll();
})();
