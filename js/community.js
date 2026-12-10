/* ============================================================
 * 有谱么 APP 一比一复刻 · 社区页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-07
 * 数据接口：data/community.json
 * 功能：推荐/最新/求谱话题切换、点赞（本地持久化）、关联曲谱跳转
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var allPosts = [];
  var songsMap = {};
  var currentTopic = 'recommend';

  function isLiked(postId) {
    return yoopu.store.get('likedPosts', []).indexOf(postId) !== -1;
  }

  function toggleLike(postId, button) {
    var list = yoopu.store.get('likedPosts', []);
    var pos = list.indexOf(postId);
    if (pos === -1) {
      list.push(postId);
      yoopu.toast('点赞成功');
    } else {
      list.splice(pos, 1);
    }
    yoopu.store.set('likedPosts', list);
    button.classList.toggle('zj_liked', pos === -1);
    var countEl = button.querySelector('span');
    var base = allPosts.filter(function (p) { return p.id === postId; })[0].likes;
    countEl.textContent = base + (pos === -1 ? 1 : 0);
  }

  function renderPosts() {
    var list = allPosts.slice();
    if (currentTopic === 'recommend') {
      list.sort(function (a, b) { return b.likes - a.likes; });
    } else if (currentTopic === 'ask') {
      list = list.filter(function (p) { return p.topic === '求谱'; });
    }

    if (!list.length) {
      yoopu.$('#zhangjingheng_post_list').innerHTML =
        '<div class="zj_empty">' + yoopu.icon('zj-community') + '<p>该话题下暂无动态</p></div>';
      return;
    }

    yoopu.$('#zhangjingheng_post_list').innerHTML = list.map(function (post) {
      var liked = isLiked(post.id);
      var songChip = '';
      if (post.songId && songsMap[post.songId]) {
        var song = songsMap[post.songId];
        songChip = '<a class="zhangjingheng_post_song" href="song.html?id=' + song.id + '">' +
          '<img src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
          '<span class="zj_flex1">关联曲谱：' + yoopu.escapeHTML(song.name) + '</span>' +
          yoopu.icon('zj-chevron', 'zj_ic_sm') + '</a>';
      }
      return '<article class="zhangjingheng_post">' +
        '<div class="zhangjingheng_post_head">' +
        '<img src="' + post.user.avatar + '" alt="' + yoopu.escapeHTML(post.user.name) + '头像">' +
        '<div><div class="zhangjingheng_post_name">' + yoopu.escapeHTML(post.user.name) + '</div>' +
        '<div class="zhangjingheng_post_time">' + yoopu.escapeHTML(post.time) + '</div></div>' +
        '<span class="zhangjingheng_post_topic">#' + yoopu.escapeHTML(post.topic) + '</span>' +
        '</div>' +
        '<a href="post.html?id=' + post.id + '"><p class="zhangjingheng_post_text">' + yoopu.escapeHTML(post.text) + '</p></a>' +
        songChip +
        '<div class="zhangjingheng_post_stats">' +
        '<button class="zhangjingheng_post_stat ' + (liked ? 'zj_liked' : '') + '" data-post="' + post.id + '">' +
        yoopu.icon('zj-thumb', 'zj_ic_sm') + '<span>' + post.likes + '</span></button>' +
        '<a class="zhangjingheng_post_stat" href="post.html?id=' + post.id + '">' +
        yoopu.icon('zj-comment', 'zj_ic_sm') + '<span>' + post.comments.length + '</span></a>' +
        '<button class="zhangjingheng_post_stat" data-share="' + post.id + '">' +
        yoopu.icon('zj-share', 'zj_ic_sm') + '<span>分享</span></button>' +
        '</div></article>';
    }).join('');

    /* 绑定点赞与分享 */
    yoopu.$$('#zhangjingheng_post_list .zhangjingheng_post_stat[data-post]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleLike(parseInt(btn.dataset.post, 10), btn);
      });
    });
    yoopu.$$('#zhangjingheng_post_list .zhangjingheng_post_stat[data-share]').forEach(function (btn) {
      btn.addEventListener('click', function () { yoopu.toast('动态链接已复制'); });
    });
  }

  function bindTabs() {
    yoopu.$$('#zhangjingheng_topic_tabs .zj_chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        yoopu.$$('#zhangjingheng_topic_tabs .zj_chip').forEach(function (c) { c.classList.remove('zj_active'); });
        chip.classList.add('zj_active');
        currentTopic = chip.dataset.topic;
        renderPosts();
      });
    });
  }

  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  yoopu.$('#zhangjingheng_btn_notice').addEventListener('click', function () {
    yoopu.toast('社区公告：文明交流，禁止盗传商业曲谱');
  });
  yoopu.$('#zhangjingheng_fab_post').addEventListener('click', function () {
    yoopu.toast('发布动态请前往网页版 yoopu.me');
  });

  bindTabs();

  Promise.all([
    yoopu.fetchJSON('data/community.json'),
    yoopu.fetchJSON('data/songs.json')
  ]).then(function (results) {
    allPosts = results[0].posts;
    results[1].songs.forEach(function (song) { songsMap[song.id] = song; });
    renderPosts();
  }).catch(function (err) {
    console.error('接口加载失败', err);
    yoopu.$('#zhangjingheng_post_list').innerHTML =
      '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>';
  });
})();
