/* ============================================================
 * 有谱么 APP 一比一复刻 · 曲谱详情页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-07
 * 数据接口：data/songs.json（按 id 查询单曲）
 * 核心功能：一键转调（和弦实时重算）/ 变调夹 / 拍速 / 名称显示（名称·图示·级数）
 *           段落进度跳转 / 自动滚屏 / 收藏 / 练琴计时
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  /* ---------- 十二平均律音名 ---------- */
  var NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  /* 降号归一化映射 */
  var FLAT_MAP = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
  /* 级数罗马数字（相对原调） */
  var ROMAN = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'];
  /* 大调音阶半音步进：0 2 4 5 7 9 11 */
  var MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];

  /* ---------- 页面状态 ---------- */
  var state = {
    song: null,
    semitone: 0,      /* 移调半音数 */
    capo: 0,          /* 变调夹品位 */
    tempo: 92,        /* 拍速 */
    display: 'name',  /* 显示方式：name 名称 / diagram 图示 / degree 级数 */
    practiceSec: 0    /* 本次练琴秒数 */
  };

  /* ============================================================
   * 和弦理论工具
   * ============================================================ */
  function parseChord(chord) {
    var match = /^([A-G])(#|b)?(.*)$/.exec(chord);
    if (!match) { return null; }
    var root = match[1] + (match[2] || '');
    return { root: root, suffix: match[3] || '' };
  }

  function rootIndex(root) {
    var name = FLAT_MAP[root] || root;
    return NOTES.indexOf(name);
  }

  /* 按半音数移调单个和弦 */
  function transposeChord(chord, semitone) {
    var parsed = parseChord(chord);
    if (!parsed) { return chord; }
    var idx = rootIndex(parsed.root);
    if (idx === -1) { return chord; }
    return NOTES[(idx + semitone + 12) % 12] + parsed.suffix;
  }

  /* 和弦相对原调的级数（移调不改变级数） */
  function chordToDegree(chord, key) {
    var parsed = parseChord(chord);
    if (!parsed) { return chord; }
    var idx = rootIndex(parsed.root);
    var keyIdx = rootIndex(key);
    if (idx === -1 || keyIdx === -1) { return chord; }
    /* 按大调音阶步进查找音级，非调内和弦回退为和弦名 */
    for (var degree = 0; degree < 7; degree++) {
      if ((keyIdx + MAJOR_STEPS[degree]) % 12 === idx) {
        return ROMAN[degree] + parsed.suffix;
      }
    }
    return chord;
  }

  /* ============================================================
   * 曲谱渲染
   * ============================================================ */
  function renderChordLabel(chord) {
    if (state.display === 'diagram') {
      var shape = yoopu.CHORD_SHAPES[chord];
      if (shape) { return yoopu.chordDiagramHTML(shape, 26); }
    }
    if (state.display === 'degree') {
      return chordToDegree(chord, state.song.key);
    }
    return yoopu.escapeHTML(chord);
  }

  function renderScore() {
    if (!state.song) { return; }
    var html = '';
    state.song.sections.forEach(function (section, si) {
      html += '<section class="zhangjingheng_songsec" id="zhangjingheng_sec_' + si + '">' +
        '<h3 class="zhangjingheng_songsec_title">' + yoopu.escapeHTML(section.name) +
        '<span>' + (si + 1) + ' / ' + state.song.sections.length + '</span></h3>';
      section.lines.forEach(function (line) {
        /* 整行无歌词时按纯和弦行布局（前奏/间奏） */
        var instrumental = line.segments.every(function (seg) { return !seg[1]; });
        html += '<div class="zhangjingheng_line' + (instrumental ? ' zj_inst' : '') + '">';
        line.segments.forEach(function (seg) {
          var chord = transposeChord(seg[0], state.semitone);
          html += '<span class="zhangjingheng_seg">' +
            '<span class="zhangjingheng_seg_chord">' + renderChordLabel(chord) + '</span>' +
            '<span class="zhangjingheng_seg_text">' + yoopu.escapeHTML(seg[1] || '') + '</span></span>';
        });
        html += '</div>';
      });
      html += '</section>';
    });
    yoopu.$('#zhangjingheng_score').innerHTML = html;
    renderSectionChips();
  }

  /* 段落快捷跳转 chips */
  function renderSectionChips() {
    var html = '';
    state.song.sections.forEach(function (section, si) {
      html += '<button class="zhangjingheng_sec_chip" data-sec="' + si + '">' +
        yoopu.escapeHTML(section.name) + '</button>';
    });
    yoopu.$('#zhangjingheng_sections').innerHTML = html;
    yoopu.$$('#zhangjingheng_sections .zhangjingheng_sec_chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var target = yoopu.$('#zhangjingheng_sec_' + chip.dataset.sec);
        if (target) {
          yoopu.$('#zhangjingheng_page').scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
        }
      });
    });
  }

  /* ============================================================
   * 曲谱信息区
   * ============================================================ */
  function renderHero() {
    var song = state.song;
    var isFav = yoopu.store.get('favorites', []).indexOf(song.id) !== -1;
    yoopu.$('#zhangjingheng_header_title').textContent = song.name + ' · ' + song.artist;
    yoopu.$('#zhangjingheng_song_hero').innerHTML =
      '<img src="' + song.cover + '" alt="' + yoopu.escapeHTML(song.name) + '封面">' +
      '<div class="zj_flex1">' +
      '<h2>' + yoopu.escapeHTML(song.name) + '</h2>' +
      '<p class="zhangjingheng_song_artist">' + yoopu.escapeHTML(song.artist) + ' · ' + yoopu.escapeHTML(song.album || '') + '</p>' +
      '<div>' + song.types.map(function (t) { return '<span class="zj_tag">' + yoopu.escapeHTML(t) + '</span>'; }).join('') + '</div>' +
      '<div class="zhangjingheng_song_stats">' +
      '<span>' + yoopu.icon('zj-eye', 'zj_ic_sm') + ' ' + yoopu.formatCount(song.views) + '</span>' +
      '<span id="zhangjingheng_fav_count">' + yoopu.icon('zj-heart', 'zj_ic_sm') + ' ' + yoopu.formatCount(song.favors) + '</span>' +
      '<span>' + yoopu.icon('zj-user', 'zj_ic_sm') + ' ' + yoopu.escapeHTML(song.uploader) + '</span>' +
      '</div>' +
      '<div class="zhangjingheng_song_hero_btns">' +
      '<a class="zj_btn" href="metronome.html?bpm=' + song.tempo + '">' + yoopu.icon('zj-metronome', 'zj_ic_sm') + '节拍器</a>' +
      '<button class="zj_btn zj_btn_plain" id="zhangjingheng_fav_btn">' +
      yoopu.icon('zj-heart', 'zj_ic_sm') + (isFav ? '已收藏' : '收藏') + '</button>' +
      '</div></div>';

    yoopu.$('#zhangjingheng_fav_btn').addEventListener('click', function () {
      var list = yoopu.store.get('favorites', []);
      var pos = list.indexOf(song.id);
      if (pos === -1) {
        list.push(song.id);
        yoopu.toast('已加入收藏夹');
      } else {
        list.splice(pos, 1);
        yoopu.toast('已取消收藏');
      }
      yoopu.store.set('favorites', list);
      this.innerHTML = yoopu.icon('zj-heart', 'zj_ic_sm') + (pos === -1 ? '已收藏' : '收藏');
      /* 收藏心跳动画 + 收藏数即时增减 */
      yoopu.heartbeat(this);
      var countEl = yoopu.$('#zhangjingheng_fav_count');
      if (countEl) {
        var next = Math.max(0, song.favors + (pos === -1 ? 1 : -1));
        countEl.innerHTML = yoopu.icon('zj-heart', 'zj_ic_sm') + ' ' + yoopu.formatCount(next);
      }
    });
  }

  /* ============================================================
   * 控制条数值刷新
   * ============================================================ */
  function refreshControls() {
    var song = state.song;
    yoopu.$('#zhangjingheng_key_val').textContent =
      state.semitone === 0 ? song.key : transposeChord(song.key, state.semitone);
    yoopu.$('#zhangjingheng_capo_val').textContent = state.capo;
    yoopu.$('#zhangjingheng_tempo_val').textContent = state.tempo;
    yoopu.$('#zhangjingheng_display_val').textContent =
      { name: '名称', diagram: '图示', degree: '级数' }[state.display];
  }

  /* ============================================================
   * 底部动作面板（转调 / 变调夹 / 拍速 / 显示 / 滚屏速度）
   * ============================================================ */
  function openSheet(title, bodyHTML) {
    yoopu.$('#zhangjingheng_sheet_title').textContent = title;
    yoopu.$('#zhangjingheng_sheet_body').innerHTML = bodyHTML;
    yoopu.$('#zhangjingheng_mask').classList.add('zj_show');
    yoopu.$('#zhangjingheng_sheet').classList.add('zj_show');
  }

  function closeSheet() {
    yoopu.$('#zhangjingheng_mask').classList.remove('zj_show');
    yoopu.$('#zhangjingheng_sheet').classList.remove('zj_show');
  }

  /* 转调面板：半音步进，实时重算和弦 */
  function openKeySheet() {
    var song = state.song;
    var preview = state.semitone === 0 ? song.key : transposeChord(song.key, state.semitone);
    openSheet('移调 · 当前 ' + song.key + ' 调',
      '<div class="zhangjingheng_stepper">' +
      '<button id="zj_step_down" aria-label="降半音">' + yoopu.icon('zj-minus') + '</button>' +
      '<div class="zhangjingheng_stepper_val"><span id="zj_key_preview">' + preview + '</span><small>' +
      (state.semitone === 0 ? '原调' : (state.semitone > 0 ? '+' : '') + state.semitone + ' 半音') + '</small></div>' +
      '<button id="zj_step_up" aria-label="升半音">' + yoopu.icon('zj-plus') + '</button>' +
      '</div>' +
      '<div style="text-align:center;padding-bottom:16px">' +
      '<button class="zj_btn zj_btn_plain" id="zj_key_reset">恢复原调</button></div>');

    yoopu.$('#zj_step_down').addEventListener('click', function () {
      if (state.semitone > -6) { state.semitone -= 1; }
      refreshControls();
      renderScore();
      refreshKeySheet();
    });
    yoopu.$('#zj_step_up').addEventListener('click', function () {
      if (state.semitone < 6) { state.semitone += 1; }
      refreshControls();
      renderScore();
      refreshKeySheet();
    });
    yoopu.$('#zj_key_reset').addEventListener('click', function () {
      state.semitone = 0;
      refreshControls();
      renderScore();
      refreshKeySheet();
      yoopu.toast('已恢复原调 ' + song.key);
    });
  }

  function refreshKeySheet() {
    var previewEl = yoopu.$('#zj_key_preview');
    if (!previewEl) { return; }
    var song = state.song;
    var preview = state.semitone === 0 ? song.key : transposeChord(song.key, state.semitone);
    previewEl.textContent = preview;
    var sub = yoopu.$('#zj_step_up').parentNode.querySelector('small');
    sub.textContent = state.semitone === 0 ? '原调' : (state.semitone > 0 ? '+' : '') + state.semitone + ' 半音';
  }

  /* 变调夹面板 */
  function openCapoSheet() {
    var song = state.song;
    var html = '<div class="zhangjingheng_speedrows">';
    for (var i = 0; i <= 7; i++) {
      var sounding = i === 0 ? song.key : transposeChord(song.key, state.semitone + i);
      html += '<button class="zhangjingheng_speedrow ' + (state.capo === i ? 'zj_active' : '') + '" data-capo="' + i + '">' +
        (i === 0 ? '不夹变调夹' : '夹第 ' + i + ' 品') +
        '<span class="zj_text_sm zj_flex1" style="text-align:right">实际音高 ' + sounding + '</span></button>';
    }
    html += '</div>';
    openSheet('变调夹 CAPO', html);
    yoopu.$$('#zhangjingheng_sheet_body .zhangjingheng_speedrow').forEach(function (row) {
      row.addEventListener('click', function () {
        state.capo = parseInt(row.dataset.capo, 10);
        refreshControls();
        yoopu.toast(state.capo === 0 ? '已取下变调夹' : '变调夹已夹到第 ' + state.capo + ' 品');
        closeSheet();
      });
    });
  }

  /* 拍速面板 */
  function openTempoSheet() {
    openSheet('拍速 BPM',
      '<div class="zhangjingheng_tempo_val"><span id="zj_tempo_num">' + state.tempo + '</span><small>BPM</small></div>' +
      '<div class="zhangjingheng_tempo_slider"><input type="range" id="zj_tempo_range" min="40" max="200" step="1" value="' + state.tempo + '"></div>' +
      '<div style="text-align:center;padding-bottom:16px">' +
      '<a class="zj_btn" id="zj_tempo_metro" href="metronome.html?bpm=' + state.tempo + '">用节拍器打开</a></div>');
    var range = yoopu.$('#zj_tempo_range');
    range.addEventListener('input', function () {
      state.tempo = parseInt(range.value, 10);
      yoopu.$('#zj_tempo_num').textContent = state.tempo;
      refreshControls();
      yoopu.$('#zj_tempo_metro').href = 'metronome.html?bpm=' + state.tempo;
    });
  }

  /* 名称显示面板：名称 / 图示 / 级数 */
  function openDisplaySheet() {
    var options = [
      { key: 'name', label: '名称', desc: '显示和弦名称，如 C / G / Am' },
      { key: 'diagram', label: '图示', desc: '显示和弦指法图，小白也能读谱' },
      { key: 'degree', label: '级数', desc: '显示和弦级数，如 I / V / vi' }
    ];
    var html = '';
    options.forEach(function (opt) {
      html += '<button class="zhangjingheng_optrow ' + (state.display === opt.key ? 'zj_active' : '') + '" data-display="' + opt.key + '">' +
        '<div><b>' + opt.label + '</b><div class="zj_text_sm">' + opt.desc + '</div></div></button>';
    });
    openSheet('名称显示', html);
    yoopu.$$('#zhangjingheng_sheet_body .zhangjingheng_optrow').forEach(function (row) {
      row.addEventListener('click', function () {
        state.display = row.dataset.display;
        refreshControls();
        renderScore();
        yoopu.toast('已切换为「' + row.querySelector('b').textContent + '」显示');
        closeSheet();
      });
    });
  }

  /* ============================================================
   * 自动滚屏
   * ============================================================ */
  var scroller = { running: false, rafId: null, speed: 1.2 };

  function openScrollSheet() {
    var speeds = [
      { label: '慢速', value: 0.6 },
      { label: '标准', value: 1.2 },
      { label: '快速', value: 2.2 }
    ];
    var html = '<div class="zhangjingheng_speedrows">';
    speeds.forEach(function (s) {
      html += '<button class="zhangjingheng_speedrow ' + (scroller.speed === s.value ? 'zj_active' : '') + '" data-speed="' + s.value + '">' + s.label +
        '<span class="zj_text_sm zj_flex1" style="text-align:right">' + s.value + ' px/帧</span></button>';
    });
    html += '</div><div style="text-align:center;padding-bottom:16px">' +
      '<button class="zj_btn" id="zj_scroll_start">开始自动滚屏</button></div>';
    openSheet('自动滚屏设置', html);
    yoopu.$$('#zhangjingheng_sheet_body .zhangjingheng_speedrow').forEach(function (row) {
      row.addEventListener('click', function () {
        scroller.speed = parseFloat(row.dataset.speed);
        yoopu.$$('#zhangjingheng_sheet_body .zhangjingheng_speedrow').forEach(function (r) { r.classList.remove('zj_active'); });
        row.classList.add('zj_active');
      });
    });
    yoopu.$('#zj_scroll_start').addEventListener('click', function () {
      closeSheet();
      startAutoScroll();
    });
  }

  function startAutoScroll() {
    var page = yoopu.$('#zhangjingheng_page');
    if (scroller.running) { return; }
    scroller.running = true;
    yoopu.$('#zhangjingheng_scroll_fab').classList.add('zj_scrolling');
    yoopu.toast('自动滚屏已开启，再次点击停止');
    (function step() {
      if (!scroller.running) { return; }
      page.scrollTop += scroller.speed;
      if (page.scrollTop + page.clientHeight >= page.scrollHeight - 2) {
        stopAutoScroll();
        yoopu.toast('已滚到谱尾，自动滚屏结束');
        return;
      }
      scroller.rafId = requestAnimationFrame(step);
    })();
  }

  function stopAutoScroll() {
    scroller.running = false;
    if (scroller.rafId) { cancelAnimationFrame(scroller.rafId); scroller.rafId = null; }
    yoopu.$('#zhangjingheng_scroll_fab').classList.remove('zj_scrolling');
  }

  /* ============================================================
   * 练琴计时（累计写入本地存储，可在谱豆页兑换）
   * ============================================================ */
  function startPracticeTimer() {
    setInterval(function () {
      state.practiceSec += 1;
      var clock = yoopu.formatClock(state.practiceSec);
      yoopu.$('#zhangjingheng_practice_clock').textContent = clock;
      yoopu.$('#zhangjingheng_practice_time').textContent = clock;
      yoopu.$('#zhangjingheng_practice_beans').textContent = Math.floor(state.practiceSec / 60);
    }, 1000);
  }

  function savePracticeTime() {
    if (state.practiceSec < 5) { return; }
    var total = yoopu.store.get('practiceSeconds', 0) + state.practiceSec;
    yoopu.store.set('practiceSeconds', total);
  }

  /* ============================================================
   * 滚动进度：段落指示 + 进度条
   * ============================================================ */
  function initScrollProgress() {
    var page = yoopu.$('#zhangjingheng_page');
    page.addEventListener('scroll', function () {
      if (!state.song) { return; }
      var scrollTop = page.scrollTop;
      var max = page.scrollHeight - page.clientHeight;
      yoopu.$('#zhangjingheng_progress_fill').style.width = (max > 0 ? (scrollTop / max) * 100 : 0) + '%';
      var activeIndex = 0;
      state.song.sections.forEach(function (section, si) {
        var el = yoopu.$('#zhangjingheng_sec_' + si);
        if (el && el.offsetTop - 80 <= scrollTop) { activeIndex = si; }
      });
      yoopu.$('#zhangjingheng_progress_label').textContent = state.song.sections[activeIndex].name;
      yoopu.$$('#zhangjingheng_sections .zhangjingheng_sec_chip').forEach(function (chip, i) {
        chip.classList.toggle('zj_active', i === activeIndex);
      });
    });
  }

  /* ============================================================
   * 入口绑定与数据加载
   * ============================================================ */
  function bindControls() {
    yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
    yoopu.$('#zhangjingheng_btn_share').addEventListener('click', function () { yoopu.toast('曲谱链接已复制，去分享给谱友吧'); });
    yoopu.$('#zhangjingheng_btn_print').addEventListener('click', function () { yoopu.toast('打印曲谱为会员功能，演示版暂未开放'); });
    yoopu.$('#zhangjingheng_ctrl_key').addEventListener('click', openKeySheet);
    yoopu.$('#zhangjingheng_ctrl_capo').addEventListener('click', openCapoSheet);
    yoopu.$('#zhangjingheng_ctrl_tempo').addEventListener('click', openTempoSheet);
    yoopu.$('#zhangjingheng_ctrl_display').addEventListener('click', openDisplaySheet);
    yoopu.$('#zhangjingheng_mask').addEventListener('click', closeSheet);
    yoopu.$('#zhangjingheng_scroll_fab').addEventListener('click', function () {
      if (scroller.running) { stopAutoScroll(); yoopu.toast('自动滚屏已停止'); } else { openScrollSheet(); }
    });
  }

  function loadSong() {
    var id = parseInt(new URLSearchParams(location.search).get('id'), 10) || 1;
    yoopu.fetchJSON('data/songs.json').then(function (data) {
      state.song = data.songs.filter(function (s) { return s.id === id; })[0] || data.songs[0];
      state.tempo = state.song.tempo;
      /* 记录最近浏览（收藏页「最近浏览」选项卡数据源） */
      var recent = yoopu.store.get('recentViews', []).filter(function (rid) { return rid !== state.song.id; });
      recent.unshift(state.song.id);
      yoopu.store.set('recentViews', recent.slice(0, 20));
      renderHero();
      refreshControls();
      renderScore();
      startPracticeTimer();
    }).catch(function (err) {
      console.error('songs 接口失败', err);
      yoopu.$('#zhangjingheng_score').innerHTML =
        '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>曲谱加载失败，请通过本地服务器打开页面</p></div>';
    });
  }

  bindControls();
  initScrollProgress();
  loadSong();
  window.addEventListener('pagehide', savePracticeTime);
})();
