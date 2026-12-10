/* ============================================================
 * 有谱么 APP 一比一复刻 · 节拍器页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-07
 * 技术：Web Audio API 实时合成节拍音（无需任何音频文件）
 * 功能：BPM 调节、拍号切换、重音、点击测速、节奏预设、与曲谱页拍速联动
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var audioContext = null;
  var timerId = null;
  var beatIndex = 0;
  var nextTime = 0;
  var playing = false;

  var state = {
    bpm: 92,
    beats: 4,          /* 每小节拍数 */
    accent: true       /* 首拍重音 */
  };

  /* ---------- Web Audio 初始化（惰性创建，符合浏览器自动播放策略） ---------- */
  function ensureAudio() {
    if (!audioContext) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      audioContext = new Ctx();
    }
    if (audioContext.state === 'suspended') { audioContext.resume(); }
  }

  /* ---------- 合成一节拍音 ---------- */
  function click(time, strong) {
    var osc = audioContext.createOscillator();
    var gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.value = strong ? 1600 : 1000;
    gain.gain.setValueAtTime(strong ? 0.5 : 0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(time);
    osc.stop(time + 0.07);
  }

  /* ---------- 精准调度循环 ---------- */
  function scheduler() {
    var interval = 60 / state.bpm;
    while (nextTime < audioContext.currentTime + 0.12) {
      var strong = state.accent && beatIndex === 0;
      click(nextTime, strong);
      var delay = (nextTime - audioContext.currentTime) * 1000;
      (function (idx, d) {
        setTimeout(function () { paintBeat(idx); }, Math.max(0, d));
      })(beatIndex, delay);
      beatIndex = (beatIndex + 1) % state.beats;
      nextTime += interval;
    }
  }

  /* ---------- 拍点动画 ---------- */
  function paintBeat(index) {
    yoopu.$$('#zhangjingheng_metro_dots .zhangjingheng_metro_dot').forEach(function (dot, i) {
      dot.classList.toggle('zj_beat', i === index);
    });
  }

  function renderDots() {
    var html = '';
    for (var i = 0; i < state.beats; i++) {
      html += '<i class="zhangjingheng_metro_dot' + (i === 0 ? ' zj_accent' : '') + '"></i>';
    }
    yoopu.$('#zhangjingheng_metro_dots').innerHTML = html;
  }

  /* ---------- 播放控制 ---------- */
  function start() {
    ensureAudio();
    playing = true;
    beatIndex = 0;
    nextTime = audioContext.currentTime + 0.06;
    timerId = setInterval(scheduler, 25);
    yoopu.$('#zhangjingheng_play_btn').innerHTML = '<svg class="zj_ic"><use href="#zj-pause"/></svg>';
    yoopu.$('#zhangjingheng_play_btn').setAttribute('aria-label', '停止');
  }

  function stop() {
    playing = false;
    clearInterval(timerId);
    yoopu.$('#zhangjingheng_play_btn').innerHTML = '<svg class="zj_ic"><use href="#zj-play"/></svg>';
    yoopu.$('#zhangjingheng_play_btn').setAttribute('aria-label', '开始');
    yoopu.$$('#zhangjingheng_metro_dots .zhangjingheng_metro_dot').forEach(function (dot) {
      dot.classList.remove('zj_beat');
    });
  }

  /* ---------- 点击测速：取最近 4 次敲击平均值 ---------- */
  var tapTimes = [];
  function tapTempo() {
    var now = Date.now();
    tapTimes.push(now);
    if (tapTimes.length > 4) { tapTimes.shift(); }
    if (tapTimes.length >= 2) {
      var span = tapTimes[tapTimes.length - 1] - tapTimes[0];
      var bpm = Math.round((tapTimes.length - 1) * 60000 / span);
      if (bpm >= 40 && bpm <= 208) {
        state.bpm = bpm;
        refreshBpm();
      }
    }
    yoopu.toast('当前 ' + state.bpm + ' BPM');
  }

  function refreshBpm() {
    yoopu.$('#zhangjingheng_bpm_num').textContent = state.bpm;
    yoopu.$('#zhangjingheng_bpm_range').value = state.bpm;
  }

  /* ---------- 节奏预设 ---------- */
  function renderPresets() {
    var presets = [
      { name: '蹦擦擦 4/4', bpm: 100, beats: 4 },
      { name: '华尔兹 3/4', bpm: 80, beats: 3 },
      { name: '慢速练习', bpm: 60, beats: 4 },
      { name: '指弹 6/8', bpm: 72, beats: 6 }
    ];
    yoopu.$('#zhangjingheng_presets').innerHTML = presets.map(function (p, i) {
      return '<button class="zj_chip" data-preset="' + i + '">' + p.name + '</button>';
    }).join('');
    yoopu.$$('#zhangjingheng_presets .zj_chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var preset = presets[parseInt(chip.dataset.preset, 10)];
        state.bpm = preset.bpm;
        state.beats = preset.beats;
        refreshBpm();
        renderDots();
        yoopu.$('#zhangjingheng_beat_name').textContent = preset.beats + '/4 拍';
        yoopu.toast('已切换到「' + preset.name + '」');
      });
    });
  }

  /* ---------- 事件绑定 ---------- */
  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  yoopu.$('#zhangjingheng_btn_sound').addEventListener('click', function () {
    state.accent = !state.accent;
    yoopu.toast(state.accent ? '已开启首拍重音' : '已关闭首拍重音');
    renderDots();
  });
  yoopu.$('#zhangjingheng_play_btn').addEventListener('click', function () {
    if (playing) { stop(); } else { start(); }
  });
  yoopu.$('#zhangjingheng_tap_btn').addEventListener('click', tapTempo);
  yoopu.$('#zhangjingheng_reset_btn').addEventListener('click', function () {
    state.bpm = 92;
    state.beats = 4;
    refreshBpm();
    renderDots();
    yoopu.$('#zhangjingheng_beat_name').textContent = '4/4 拍';
    yoopu.toast('已复位为 92 BPM');
  });
  yoopu.$('#zhangjingheng_bpm_range').addEventListener('input', function () {
    state.bpm = parseInt(this.value, 10);
    yoopu.$('#zhangjingheng_bpm_num').textContent = state.bpm;
  });

  /* ---------- 初始化：支持从曲谱页带入拍速 ---------- */
  var bpmParam = parseInt(new URLSearchParams(location.search).get('bpm'), 10);
  if (bpmParam && bpmParam >= 40 && bpmParam <= 208) { state.bpm = bpmParam; }

  refreshBpm();
  renderDots();
  renderPresets();
})();
