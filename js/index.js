/* ============================================================
 * 有谱么 APP 一比一复刻 · 首页（发现页）脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/banners.json、data/songs.json、data/categories.json、data/community.json、data/ranking.json
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  /* ============================================================
   * 轮播图：自动播放 + 指示点 + 触摸滑动
   * ============================================================ */
  var carousel = {
    index: 0,
    count: 0,
    timer: null
  };

  function renderBanners(banners) {
    var track = yoopu.$('#zhangjingheng_banner_track');
    var dots = yoopu.$('#zhangjingheng_banner_dots');
    var trackHTML = '';
    var dotsHTML = '';
    banners.forEach(function (banner, i) {
      trackHTML += '<a class="zhangjingheng_banner_slide" href="' + banner.link + '">' +
        '<img src="' + banner.cover + '" alt="' + yoopu.escapeHTML(banner.title) + '">' +
        '<span class="zhangjingheng_banner_text"><h3>' + yoopu.escapeHTML(banner.title) + '</h3>' +
        '<p>' + yoopu.escapeHTML(banner.subtitle) + '</p></span></a>';
      dotsHTML += '<i class="' + (i === 0 ? 'zj_active' : '') + '"></i>';
    });
    track.innerHTML = trackHTML;
    dots.innerHTML = dotsHTML;
    carousel.count = banners.length;
    startCarousel();
  }

  function goSlide(index) {
    if (carousel.count === 0) { return; }
    carousel.index = (index + carousel.count) % carousel.count;
    yoopu.$('#zhangjingheng_banner_track').style.transform = 'translateX(-' + carousel.index * 100 + '%)';
    yoopu.$$('#zhangjingheng_banner_dots i').forEach(function (dot, i) {
      dot.classList.toggle('zj_active', i === carousel.index);
    });
  }

  function startCarousel() {
    stopCarousel();
    carousel.timer = setInterval(function () { goSlide(carousel.index + 1); }, 4000);
  }

  function stopCarousel() {
    if (carousel.timer) { clearInterval(carousel.timer); carousel.timer = null; }
  }

  function initCarouselTouch() {
    var banner = yoopu.$('#zhangjingheng_banner');
    var startX = 0;
    var startY = 0;
    banner.addEventListener('touchstart', function (event) {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
      stopCarousel();
    }, { passive: true });
    banner.addEventListener('touchend', function (event) {
      var dx = event.changedTouches[0].clientX - startX;
      var dy = event.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        goSlide(carousel.index + (dx < 0 ? 1 : -1));
      }
      startCarousel();
    }, { passive: true });
  }

  /* ============================================================
   * 每日推荐：支持「换一批」
   * ============================================================ */
  var pickIndex = 0;
  var allSongs = [];

  function renderPick() {
    if (allSongs.length === 0) { return; }
    var song = allSongs[pickIndex % allSongs.length];
    yoopu.$('#zhangjingheng_pick').innerHTML =
      '<a href="song.html?id=' + song.id + '"><img class="zhangjingheng_pick_cover" src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面"></a>' +
      '<div class="zhangjingheng_pick_info">' +
      '<h4><a href="song.html?id=' + song.id + '">' + yoopu.escapeHTML(song.name) + '</a></h4>' +
      '<p class="zhangjingheng_pick_meta">' + yoopu.escapeHTML(song.artist) + ' · ' + yoopu.escapeHTML(song.types.join(' / ')) + '</p>' +
      '<p class="zj_text_sm">原调 ' + song.key + ' · ' + song.tempo + ' BPM · ' + yoopu.formatCount(song.views) + '人弹过</p>' +
      '<div class="zhangjingheng_pick_btns">' +
      '<a class="zj_btn" href="song.html?id=' + song.id + '">' + yoopu.icon('zj-play', 'zj_ic_sm') + '开始练琴</a>' +
      '<button class="zj_btn zj_btn_plain" id="zhangjingheng_pick_fav">' + yoopu.icon('zj-heart', 'zj_ic_sm') + '收藏</button>' +
      '</div></div>';
    bindPickFav(song.id);
  }

  function bindPickFav(songId) {
    var btn = yoopu.$('#zhangjingheng_pick_fav');
    var favs = yoopu.store.get('favorites', []);
    if (favs.indexOf(songId) !== -1) { btn.classList.add('zj_liked'); }
    btn.addEventListener('click', function () {
      var list = yoopu.store.get('favorites', []);
      var pos = list.indexOf(songId);
      if (pos === -1) {
        list.push(songId);
        yoopu.toast('已加入收藏夹');
      } else {
        list.splice(pos, 1);
        yoopu.toast('已取消收藏');
      }
      yoopu.store.set('favorites', list);
      btn.classList.toggle('zj_liked', pos === -1);
    });
  }

  /* ============================================================
   * 热门曲谱：横向滑动卡片
   * ============================================================ */
  function renderHot(songs) {
    var hot = songs.slice().sort(function (a, b) { return b.views - a.views; }).slice(0, 8);
    var html = '';
    hot.forEach(function (song, i) {
      html += '<a class="zhangjingheng_hotitem" href="song.html?id=' + song.id + '">' +
        '<img class="zhangjingheng_hotitem_cover" src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
        '<span class="zhangjingheng_hotitem_rank ' + (i < 3 ? 'zj_top' : '') + '">' + (i + 1) + '</span>' +
        '<h5 class="zj_ellipsis">' + yoopu.escapeHTML(song.name) + '</h5>' +
        '<p class="zj_ellipsis">' + yoopu.escapeHTML(song.artist) + '</p></a>';
    });
    yoopu.$('#zhangjingheng_hotscroll').innerHTML = html;
  }

  /* ============================================================
   * 乐器分类九宫格
   * ============================================================ */
  function renderCategories(categories) {
    var html = '';
    categories.forEach(function (cat) {
      html += '<a class="zhangjingheng_catgrid_item" href="category.html?type=' + cat.id + '">' +
        '<i>' + yoopu.icon(cat.icon, 'zj_ic_lg') + '</i>' +
        '<span>' + yoopu.escapeHTML(cat.name) + '</span>' +
        '<span>' + yoopu.formatCount(cat.count) + ' 首</span></a>';
    });
    yoopu.$('#zhangjingheng_catgrid').innerHTML = html;
  }

  /* ============================================================
   * 社区精选（首页预览 3 条）
   * ============================================================ */
  function renderCommunity(posts) {
    var html = '';
    posts.slice(0, 3).forEach(function (post) {
      html += '<a class="zhangjingheng_cpost" href="post.html?id=' + post.id + '">' +
        '<img src="' + post.user.avatar + '" alt="' + yoopu.escapeHTML(post.user.name) + '头像">' +
        '<div class="zhangjingheng_cpost_body">' +
        '<h5>' + yoopu.escapeHTML(post.user.name) + ' · ' + yoopu.escapeHTML(post.time) + '</h5>' +
        '<p>' + yoopu.escapeHTML(post.text) + '</p>' +
        '<div class="zhangjingheng_cpost_stats">' +
        '<span>' + yoopu.icon('zj-thumb', 'zj_ic_sm') + ' ' + post.likes + '</span>' +
        '<span>' + yoopu.icon('zj-comment', 'zj_ic_sm') + ' ' + post.comments.length + '</span>' +
        '</div></div></a>';
    });
    yoopu.$('#zhangjingheng_cposts').innerHTML = html;
  }

  /* ============================================================
   * 练琴榜入口头像组
   * ============================================================ */
  function renderRankStrip(users) {
    yoopu.$('#zhangjingheng_rankstrip_avatars').innerHTML =
      users.slice(0, 4).map(function (u) {
        return '<img src="' + u.avatar + '" alt="' + yoopu.escapeHTML(u.name) + '头像">';
      }).join('');
  }

  /* ============================================================
   * 入口绑定与数据加载
   * ============================================================ */
  function bindEntries() {
    yoopu.$('#zhangjingheng_msg_btn').addEventListener('click', function () {
      yoopu.toast('暂无新消息');
    });
    yoopu.$('#zhangjingheng_tuner_entry').addEventListener('click', function () {
      yoopu.toast('调音器需要麦克风权限，演示版暂未开放');
    });
    yoopu.$('#zhangjingheng_pick_refresh').addEventListener('click', function () {
      pickIndex += 1;
      renderPick();
      yoopu.toast('已为你换一首');
    });
  }

  function loadAll() {
    yoopu.fetchJSON('data/banners.json').then(function (data) {
      renderBanners(data.banners);
    }).catch(function (err) { console.error('banners 接口失败', err); });

    yoopu.fetchJSON('data/songs.json').then(function (data) {
      allSongs = data.songs;
      renderPick();
      renderHot(allSongs);
    }).catch(function (err) { console.error('songs 接口失败', err); });

    yoopu.fetchJSON('data/categories.json').then(function (data) {
      renderCategories(data.instruments);
    }).catch(function (err) { console.error('categories 接口失败', err); });

    yoopu.fetchJSON('data/community.json').then(function (data) {
      renderCommunity(data.posts);
    }).catch(function (err) { console.error('community 接口失败', err); });

    yoopu.fetchJSON('data/ranking.json').then(function (data) {
      renderRankStrip(data.practiceUsers);
    }).catch(function (err) { console.error('ranking 接口失败', err); });
  }

  initCarouselTouch();
  bindEntries();
  loadAll();
})();
