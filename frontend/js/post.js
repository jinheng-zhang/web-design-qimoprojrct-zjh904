/* ============================================================
 * 有谱么 APP 一比一复刻 · 动态详情页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-07
 * 数据接口：data/community.json
 * 功能：动态正文、评论列表、发表评论（本地追加）
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var post = null;
  var localComments = [];

  function renderDetail(song) {
    var songChip = '';
    if (song) {
      songChip = '<a class="zhangjingheng_post_song" href="song.html?id=' + song.id + '" style="margin:10px 0">' +
        '<img src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
        '<span class="zj_flex1">关联曲谱：' + yoopu.escapeHTML(song.name) + ' · ' + yoopu.escapeHTML(song.artist) + '</span>' +
        yoopu.icon('zj-chevron', 'zj_ic_sm') + '</a>';
    }
    yoopu.$('#zhangjingheng_post_detail').innerHTML =
      '<div class="zj_card">' +
      '<div class="zhangjingheng_post_head">' +
      '<img src="' + post.user.avatar + '" alt="' + yoopu.escapeHTML(post.user.name) + '头像">' +
      '<div><div class="zhangjingheng_post_name">' + yoopu.escapeHTML(post.user.name) + '</div>' +
      '<div class="zhangjingheng_post_time">' + yoopu.escapeHTML(post.time) + '</div></div>' +
      '<span class="zhangjingheng_post_topic">#' + yoopu.escapeHTML(post.topic) + '</span>' +
      '</div>' +
      '<p class="zhangjingheng_post_text">' + yoopu.escapeHTML(post.text) + '</p>' +
      songChip +
      '<div class="zhangjingheng_post_stats">' +
      '<span class="zhangjingheng_post_stat">' + yoopu.icon('zj-thumb', 'zj_ic_sm') + ' ' + post.likes + '</span>' +
      '<span class="zhangjingheng_post_stat">' + yoopu.icon('zj-comment', 'zj_ic_sm') + ' ' + (post.comments.length + localComments.length) + '</span>' +
      '<span class="zhangjingheng_post_stat">' + yoopu.icon('zj-eye', 'zj_ic_sm') + ' ' + yoopu.formatCount(1200 + post.id * 360) + '</span>' +
      '</div></div>';
  }

  function renderComments() {
    var all = localComments.concat(post.comments);
    yoopu.$('#zhangjingheng_comment_count').textContent = '(' + all.length + ')';
    yoopu.$('#zhangjingheng_comment_list').innerHTML = all.map(function (comment) {
      return '<div class="zhangjingheng_comment">' +
        '<img src="assets/images/avatar-6.svg" alt="' + yoopu.escapeHTML(comment.user) + '头像">' +
        '<div class="zhangjingheng_comment_body">' +
        '<div class="zhangjingheng_comment_name">' + yoopu.escapeHTML(comment.user) + '</div>' +
        '<p class="zhangjingheng_comment_text">' + yoopu.escapeHTML(comment.text) + '</p>' +
        '<div class="zhangjingheng_comment_time">' + yoopu.escapeHTML(comment.time || '刚刚') + '</div>' +
        '</div></div>';
    }).join('') || '<div class="zj_empty" style="padding:30px 0">' + yoopu.icon('zj-comment') + '<p>还没有评论，来抢占沙发</p></div>';
  }

  function bindComment() {
    var input = yoopu.$('#zhangjingheng_comment_input');
    yoopu.$('#zhangjingheng_comment_send').addEventListener('click', function () {
      var text = input.value.trim();
      if (!text) { yoopu.toast('先输入评论内容'); return; }
      localComments.unshift({ user: '张敬恒', text: text, time: '刚刚' });
      input.value = '';
      renderComments();
      yoopu.toast('评论成功');
    });
  }

  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  yoopu.$('#zhangjingheng_btn_follow').addEventListener('click', function () {
    yoopu.toast('已关注 ' + (post ? post.user.name : '该谱友'));
  });

  var id = parseInt(new URLSearchParams(location.search).get('id'), 10) || 1;

  Promise.all([
    yoopu.fetchJSON('data/community.json'),
    yoopu.fetchJSON('data/songs.json')
  ]).then(function (results) {
    post = results[0].posts.filter(function (p) { return p.id === id; })[0] || results[0].posts[0];
    var song = results[1].songs.filter(function (s) { return s.id === post.songId; })[0];
    renderDetail(song);
    renderComments();
    bindComment();
  }).catch(function (err) {
    console.error('接口加载失败', err);
    yoopu.$('#zhangjingheng_post_detail').innerHTML =
      '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>数据加载失败，请通过本地服务器打开页面</p></div>';
  });
})();
