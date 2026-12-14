/* ============================================================
 * 有谱么 APP 一比一复刻 · 曲谱详情页脚本（移动端谱面版）
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-14
 * 数据接口：GET /api/songs/:id（id 取自 location.search；离线回退 data/songs.json）
 * 核心功能：一键转调（和弦实时重算）/ 变调夹 / 拍速 / 名称显示（图示·名称·级数）
 *           段落切换 / 自动滚屏 / 收藏 / 练琴计时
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
  /* 指板图主色（与截图一致：深红圆点） */
  var DOT_COLOR = '#c0392b';

  /* ---------- 页面状态 ---------- */
  var state = {
    song: null,
    semitone: 0,      /* 移调半音数 */
    capo: 0,          /* 变调夹品位 */
    tempo: 70,        /* 拍速 */
    display: 'diagram', /* 显示方式：diagram 图示 / name 名称 / degree 级数 */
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
    for (var degree = 0; degree < 7; degree++) {
      if ((keyIdx + MAJOR_STEPS[degree]) % 12 === idx) {
        return ROMAN[degree] + parsed.suffix;
      }
    }
    return chord;
  }

  /* ============================================================
   * 谱面渲染：一个和弦一个格子，指板图在上、歌词在下
   * ============================================================ */
  function chordCellHTML(chord, width) {
    if (state.display === 'degree') {
      return '<span class="zjh_degree">' + yoopu.escapeHTML(chordToDegree(chord, state.song.key)) + '</span>';
    }
    var name = '<span class="zjh_cname">' + yoopu.escapeHTML(chord) + '</span>';
    if (state.display === 'diagram') {
      var shape = yoopu.CHORD_SHAPES[chord];
      if (shape) { return name + yoopu.chordDiagramHTML(shape, width || 44, DOT_COLOR); }
    }
    return name;
  }

  function renderScore() {
    if (!state.song) { return; }
    var html = '';
    state.song.sections.forEach(function (section, si) {
      html += '<section class="zjh_sec" id="zhangjingheng_sec_' + si + '">' +
        '<div class="zjh_band">' + yoopu.escapeHTML(section.name) + '</div>';
      section.lines.forEach(function (line) {
        var instrumental = line.segments.every(function (seg) { return !seg[1]; });
        var cols = line.segments.length || 4;
        /* 列数多时缩小指板图，避免 8 和弦前奏挤在一起 */
        var diagW = cols >= 8 ? 32 : (cols >= 6 ? 37 : 44);
        /* 歌词过长时整行合并排版（指板图仍按列对齐），避免相邻列文字重叠 */
        var chars = line.segments.reduce(function (n, seg) { return n + (seg[1] || '').length; }, 0);
        var risky = line.segments.some(function (seg, i) {
          if ((seg[1] || '').length <= 7) { return false; }
          return line.segments.slice(i + 1).some(function (s) { return (s[1] || '').length > 0; });
        });
        var merged = chars > 20 || risky;
        var cls = 'zjh_line' + (instrumental ? ' zjh_inst' : '') + (merged ? ' zjh_full' : (chars > 16 ? ' zjh_dense' : ''));
        html += '<div class="' + cls + '" style="--cols:' + cols + '">';
        html += '<div class="zjh_chordrow">';
        line.segments.forEach(function (seg) {
          html += '<div class="zjh_chordcell">' + chordCellHTML(transposeChord(seg[0], state.semitone), diagW) + '</div>';
        });
        html += '</div><div class="zjh_lyricrow">';
        if (merged) {
          var text = line.segments.map(function (seg) { return seg[1] || ''; }).filter(Boolean).join('　');
          html += '<div class="zjh_lyriccell">' + yoopu.escapeHTML(text) + '</div>';
        } else {
          line.segments.forEach(function (seg) {
            html += '<div class="zjh_lyriccell">' + yoopu.escapeHTML(seg[1] || '') + '</div>';
          });
        }
        html += '</div></div>';
      });
      html += '</section>';
    });
    yoopu.$('#zhangjingheng_score').innerHTML = html;
    renderSectionChips();
    paintActiveSection();
  }

  /* 段落切换 chips（主歌 A / 主歌 B / 副歌 …） */
  function renderSectionChips() {
    var html = '';
    state.song.sections.forEach(function (section, si) {
      html += '<button class="zjh_secchip' + (si === 0 ? ' zj_active' : '') + '" data-sec="' + si + '">' +
        yoopu.escapeHTML(section.name) + '</button>';
    });
    yoopu.$('#zhangjingheng_sections').innerHTML = html;
    yoopu.$$('#zhangjingheng_sections .zjh_secchip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var target = yoopu.$('#zhangjingheng_sec_' + chip.dataset.sec);
        if (target) {
          yoopu.$('#zhangjingheng_page').scrollTo({ top: target.offsetTop - 60, behavior: 'smooth' });
        }
      });
    });
  }

  /* 滚动时高亮当前段落 */
  function paintActiveSection() {
    if (!state.song) { return; }
    var page = yoopu.$('#zhangjingheng_page');
    var pageTop = page.getBoundingClientRect().top;
    var active = 0;
    var secs = yoopu.$$('#zhangjingheng_score .zjh_sec');
    secs.forEach(function (el, i) {
      if (el.getBoundingClientRect().top - pageTop <= 90) { active = i; }
    });
    yoopu.$$('#zhangjingheng_sections .zjh_secchip').forEach(function (chip, i) {
      chip.classList.toggle('zj_active', i === active);
    });
  }

  /* ============================================================
   * 曲谱信息（头部标题 / 信息行 / 调性）
   * ============================================================ */
  function renderHeader() {
    var song = state.song;
    yoopu.$('#zhangjingheng_song_name').textContent = song.name;
    yoopu.$('#zhangjingheng_song_artist').textContent = song.artist + (song.album ? ' · ' + song.album : '');
    yoopu.$('#zhangjingheng_orig_key').textContent = song.origKey || song.key;
    yoopu.$('#zhangjingheng_sing_key').textContent = song.singKey || song.key;
    yoopu.$('#zhangjingheng_play_val').textContent = (song.playability || 92) + '%';
    yoopu.$('#zhangjingheng_rate').textContent = (song.rate || 4.5).toFixed(1);
    yoopu.$('#zj_act_metronome').href = 'metronome.html?bpm=' + song.tempo;
    /* 收藏态回填 */
    var isFav = yoopu.store.get('favorites', []).indexOf(song.id) !== -1;
    var favBtn = yoopu.$('#zhangjingheng_fav_btn');
    favBtn.querySelector('span').textContent = isFav ? '已收藏' : '收藏';
    if (isFav) { favBtn.classList.add('zj_active'); }
  }

  /* 控制条数值刷新 */
  function refreshControls() {
    var song = state.song;
    yoopu.$('#zhangjingheng_key_val').textContent =
      state.semitone === 0 ? song.key : transposeChord(song.key, state.semitone);
    yoopu.$('#zhangjingheng_tempo_val').textContent = state.tempo;
    yoopu.$('#zhangjingheng_sing_key').textContent =
      state.semitone === 0 ? (song.singKey || song.key) : transposeChord(song.singKey || song.key, state.semitone);
    yoopu.$('#zj_act_metronome').href = 'metronome.html?bpm=' + state.tempo;
  }

  /* ============================================================
   * 底部动作面板（转调 / 变调夹 / 拍速 / 显示 / 滚屏）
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
    openSheet('移调 · 原调 ' + song.key,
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
    previewEl.textContent = state.semitone === 0 ? song.key : transposeChord(song.key, state.semitone);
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

  /* 名称显示面板：图示 / 名称 / 级数 */
  function openDisplaySheet() {
    var options = [
      { key: 'diagram', label: '图示', desc: '显示和弦指板图，小白也能读谱' },
      { key: 'name', label: '名称', desc: '显示和弦名称，如 Em / C / G / D' },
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
        renderScore();
        yoopu.toast('已切换为「' + row.querySelector('b').textContent + '」显示');
        closeSheet();
      });
    });
  }

  /* 编辑（弹奏设置：变调夹 / 名称显示 / 自动滚屏） */
  function openEditSheet() {
    openSheet('编辑曲谱',
      '<div class="zhangjingheng_optrow" data-act="capo"><div><b>变调夹</b><div class="zj_text_sm">当前第 ' + state.capo +
      ' 品，点击调整</div></div></div>' +
      '<div class="zhangjingheng_optrow" data-act="display"><div><b>名称显示</b><div class="zj_text_sm">图示 / 名称 / 级数三种读谱方式</div></div></div>' +
      '<div class="zhangjingheng_optrow" data-act="scroll"><div><b>自动滚屏</b><div class="zj_text_sm">三档速度，到底自动停止</div></div></div>');
    yoopu.$$('#zhangjingheng_sheet_body .zhangjingheng_optrow').forEach(function (row) {
      row.addEventListener('click', function () {
        var act = row.dataset.act;
        if (act === 'capo') { openCapoSheet(); }
        if (act === 'display') { openDisplaySheet(); }
        if (act === 'scroll') { openScrollSheet(); }
      });
    });
  }

  /* 更多（分享 / 打印 / 练琴记录） */
  function openMoreSheet() {
    openSheet('更多',
      '<div class="zhangjingheng_optrow" data-act="share"><div><b>分享曲谱</b><div class="zj_text_sm">复制链接分享给谱友</div></div></div>' +
      '<div class="zhangjingheng_optrow" data-act="print"><div><b>打印曲谱</b><div class="zj_text_sm">会员功能，演示版暂未开放</div></div></div>' +
      '<div class="zhangjingheng_optrow" data-act="practice"><div><b>练琴记录</b><div class="zj_text_sm">本次已练 ' +
      yoopu.formatClock(state.practiceSec) + '</div></div></div>');
    yoopu.$$('#zhangjingheng_sheet_body .zhangjingheng_optrow').forEach(function (row) {
      row.addEventListener('click', function () {
        var act = row.dataset.act;
        if (act === 'share') { yoopu.toast('曲谱链接已复制，去分享给谱友吧'); }
        if (act === 'print') { yoopu.toast('打印曲谱为会员功能，演示版暂未开放'); }
        if (act === 'practice') { closeSheet(); return; }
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
      var t = yoopu.$('#zhangjingheng_practice_time');
      if (t) { t.textContent = clock; }
      var b = yoopu.$('#zhangjingheng_practice_beans');
      if (b) { b.textContent = Math.floor(state.practiceSec / 60); }
    }, 1000);
  }

  function savePracticeTime() {
    if (state.practiceSec < 5) { return; }
    var total = yoopu.store.get('practiceSeconds', 0) + state.practiceSec;
    yoopu.store.set('practiceSeconds', total);
  }

  /* ============================================================
   * 入口绑定与数据加载
   * ============================================================ */
  function bindControls() {
    yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
    yoopu.$('#zhangjingheng_btn_more').addEventListener('click', openMoreSheet);
    yoopu.$('#zhangjingheng_ctrl_key').addEventListener('click', openKeySheet);
    yoopu.$('#zhangjingheng_ctrl_tempo').addEventListener('click', openTempoSheet);
    yoopu.$('#zhangjingheng_ctrl_display').addEventListener('click', openDisplaySheet);
    yoopu.$('#zhangjingheng_btn_edit').addEventListener('click', openEditSheet);
    yoopu.$('#zhangjingheng_btn_share').addEventListener('click', function () {
      yoopu.toast('曲谱链接已复制，去分享给谱友吧');
    });
    yoopu.$('#zj_act_landscape').addEventListener('click', function () {
      yoopu.toast('横屏谱面：演示版沿用竖屏适配');
    });
    yoopu.$('#zhangjingheng_fav_btn').addEventListener('click', function () {
      var song = state.song;
      var list = yoopu.store.get('favorites', []);
      var pos = list.indexOf(song.id);
      if (pos === -1) { list.push(song.id); yoopu.toast('已加入收藏夹'); } else { list.splice(pos, 1); yoopu.toast('已取消收藏'); }
      yoopu.store.set('favorites', list);
      this.querySelector('span').textContent = pos === -1 ? '已收藏' : '收藏';
      this.classList.toggle('zj_active', pos === -1);
      yoopu.heartbeat(this.querySelector('svg'));
    });
    yoopu.$('#zhangjingheng_mask').addEventListener('click', closeSheet);
    yoopu.$('#zhangjingheng_scroll_fab').addEventListener('click', function () {
      if (scroller.running) { stopAutoScroll(); yoopu.toast('自动滚屏已停止'); } else { openScrollSheet(); }
    });
    yoopu.$('#zhangjingheng_page').addEventListener('scroll', paintActiveSection);
  }

  /* ============================================================
   * 功能名称：加载曲谱详情
   * 作用：从 URL 取 id，调用详情接口 /api/songs/:id 拿单条曲谱
   * 实现思路：统一走 yoopu.fetchDetail，由接口层决定走接口还是静态 JSON；
   *          成功后写入 state.song 并渲染谱面，失败给空状态提示
   * ============================================================ */
  function loadSong() {
    var id = parseInt(new URLSearchParams(location.search).get('id'), 10) || 1;
    yoopu.fetchDetail('songs', id).then(function (song) {
      state.song = song;
      state.tempo = state.song.tempo;
      /* 记录最近浏览（收藏页「最近浏览」选项卡数据源） */
      var recent = yoopu.store.get('recentViews', []).filter(function (rid) { return rid !== state.song.id; });
      recent.unshift(state.song.id);
      yoopu.store.set('recentViews', recent.slice(0, 20));
      renderHeader();
      refreshControls();
      renderScore();
      startPracticeTimer();
    }).catch(function (err) {
      console.error('曲谱详情加载失败', err);
      yoopu.$('#zhangjingheng_score').innerHTML =
        '<div class="zj_empty">' + yoopu.icon('zj-note') + '<p>曲谱加载失败：' + yoopu.escapeHTML(err.message) + '</p></div>';
    });
  }

  bindControls();
  loadSong();
  window.addEventListener('pagehide', savePracticeTime);
})();
