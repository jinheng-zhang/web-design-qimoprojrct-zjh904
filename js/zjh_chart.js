/* ============================================================
 * 有谱么 APP 复刻 · 原生 Canvas 图表库
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 功能：横向柱状图、折线面积图、环形图，全部手写 Canvas，无第三方库
 * 说明：数据由后台统计接口下发；图表带绘制动画与窗口自适应
 * ============================================================ */
(function () {
  'use strict';

  var PALETTE = ['#d63c2f', '#c98a2e', '#3f7f9e', '#5b4a8a', '#2e7d32', '#b5651d', '#8a6d3b', '#7d756a'];
  var FONT = '"PingFang SC", "Microsoft YaHei", Arial, sans-serif';

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  /* 按设备像素比放大画布，避免高分屏模糊 */
  function setup(canvas) {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width || canvas.clientWidth || 320));
    var h = Math.max(150, Math.round(rect.height || canvas.clientHeight || 180));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }

  /* 统一的帧动画入口，重复调用会取消上一轮动画 */
  function animate(canvas, duration, draw) {
    if (canvas._raf) { cancelAnimationFrame(canvas._raf); }
    var start = null;
    function frame(ts) {
      if (start === null) { start = ts; }
      var progress = Math.min(1, (ts - start) / duration);
      draw(easeOutCubic(progress));
      if (progress < 1) { canvas._raf = requestAnimationFrame(frame); }
    }
    canvas._raf = requestAnimationFrame(frame);
  }

  /* 文本截断：超出宽度时补省略号 */
  function clipText(ctx, text, maxWidth) {
    var value = String(text);
    if (ctx.measureText(value).width <= maxWidth) { return value; }
    while (value.length > 1 && ctx.measureText(value + '…').width > maxWidth) {
      value = value.slice(0, -1);
    }
    return value + '…';
  }

  /* 数字简写：1286000 → 128.6万 */
  function shortNumber(num) {
    var value = Number(num) || 0;
    if (value >= 100000000) { return (value / 100000000).toFixed(1).replace(/\.0$/, '') + '亿'; }
    if (value >= 10000) { return (value / 10000).toFixed(1).replace(/\.0$/, '') + '万'; }
    return String(value);
  }

  /* ============================================================
   * 横向柱状图：适合中文标签 + 数值差异大的场景
   * ============================================================ */
  function bar(canvas, items, options) {
    if (!canvas || !items || !items.length) { return; }
    var data = items.slice();
    var max = Math.max.apply(null, data.map(function (d) { return d.value; })) || 1;
    canvas._draw = function (progress) {
      var stage = setup(canvas);
      var ctx = stage.ctx;
      var w = stage.w;
      var h = stage.h;
      var padL = Math.min(96, Math.max(64, w * 0.26));
      var padR = 52;
      var padT = 8;
      var padB = 6;
      var rowH = (h - padT - padB) / data.length;
      var barH = Math.max(8, Math.min(20, rowH * 0.56));

      data.forEach(function (item, index) {
        var y = padT + index * rowH + (rowH - barH) / 2;
        var trackW = w - padL - padR;
        var valueW = Math.max(2, trackW * (item.value / max) * progress);

        /* 轨道 */
        ctx.fillStyle = '#f1ede4';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(padL, y, trackW, barH, barH / 2) : ctx.rect(padL, y, trackW, barH);
        ctx.fill();

        /* 渐变柱体 */
        var gradient = ctx.createLinearGradient(padL, 0, padL + trackW, 0);
        gradient.addColorStop(0, '#d63c2f');
        gradient.addColorStop(1, '#f0a58e');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(padL, y, valueW, barH, barH / 2) : ctx.rect(padL, y, valueW, barH);
        ctx.fill();

        /* 曲名（右对齐，贴近柱体） */
        ctx.fillStyle = '#3d3730';
        ctx.font = '12px ' + FONT;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(clipText(ctx, item.label, padL - 12), padL - 10, y + barH / 2);

        /* 数值（柱体右侧） */
        ctx.fillStyle = '#8a8175';
        ctx.textAlign = 'left';
        ctx.fillText(shortNumber(Math.round(item.value * progress)), padL + valueW + 8, y + barH / 2);
      });
    };
    animate(canvas, (options && options.duration) || 700, canvas._draw);
    bindResize(canvas);
  }

  /* ============================================================
   * 折线面积图：展示近 7 日趋势
   * ============================================================ */
  function line(canvas, items, options) {
    if (!canvas || !items || !items.length) { return; }
    var data = items.slice();
    var max = Math.max.apply(null, data.map(function (d) { return d.value; }));
    max = Math.max(4, Math.ceil(max * 1.25));

    canvas._draw = function (progress) {
      var stage = setup(canvas);
      var ctx = stage.ctx;
      var w = stage.w;
      var h = stage.h;
      var padL = 34;
      var padR = 14;
      var padT = 14;
      var padB = 26;
      var innerW = w - padL - padR;
      var innerH = h - padT - padB;
      var stepX = data.length > 1 ? innerW / (data.length - 1) : 0;

      /* 网格与 Y 轴刻度 */
      ctx.font = '11px ' + FONT;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (var g = 0; g <= 4; g++) {
        var y = padT + innerH * (g / 4);
        ctx.strokeStyle = g === 4 ? '#ded7ca' : '#f1ede4';
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        ctx.fillStyle = '#a39a8d';
        ctx.fillText(String(Math.round(max * (1 - g / 4))), padL - 8, y);
      }

      /* 折线与面积 */
      var points = data.map(function (item, index) {
        return {
          x: padL + index * stepX,
          y: padT + innerH * (1 - (item.value / max) * progress)
        };
      });

      var area = ctx.createLinearGradient(0, padT, 0, padT + innerH);
      area.addColorStop(0, 'rgba(214, 60, 47, 0.22)');
      area.addColorStop(1, 'rgba(214, 60, 47, 0.02)');
      ctx.beginPath();
      ctx.moveTo(points[0].x, padT + innerH);
      points.forEach(function (p) { ctx.lineTo(p.x, p.y); });
      ctx.lineTo(points[points.length - 1].x, padT + innerH);
      ctx.closePath();
      ctx.fillStyle = area;
      ctx.fill();

      ctx.beginPath();
      points.forEach(function (p, i) {
        if (i === 0) { ctx.moveTo(p.x, p.y); }
        else { ctx.lineTo(p.x, p.y); }
      });
      ctx.strokeStyle = '#d63c2f';
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.stroke();

      /* 数据点与 X 轴标签 */
      points.forEach(function (p, index) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#d63c2f';
        ctx.stroke();

        ctx.fillStyle = '#8a8175';
        ctx.font = '11px ' + FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(data[index].weekday || data[index].label, p.x, padT + innerH + 8);
      });
    };
    animate(canvas, (options && options.duration) || 800, canvas._draw);
    bindResize(canvas);
  }

  /* ============================================================
   * 环形图：展示类型占比
   * ============================================================ */
  function donut(canvas, items, options) {
    if (!canvas || !items || !items.length) { return; }
    var data = items.slice(0, 6);
    var total = data.reduce(function (sum, d) { return sum + Number(d.value || 0); }, 0) || 1;

    canvas._draw = function (progress) {
      var stage = setup(canvas);
      var ctx = stage.ctx;
      var w = stage.w;
      var h = stage.h;
      var legendW = Math.min(150, w * 0.42);
      var cx = (w - legendW) / 2;
      var cy = h / 2;
      var radius = Math.max(34, Math.min((w - legendW) / 2 - 10, h / 2 - 14));
      var inner = radius * 0.6;

      var start = -Math.PI / 2;
      data.forEach(function (item, index) {
        var slice = (Number(item.value) / total) * Math.PI * 2 * progress;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, start + slice);
        ctx.closePath();
        ctx.fillStyle = PALETTE[index % PALETTE.length];
        ctx.fill();
        start += slice;
      });

      /* 中心挖空 + 总数 */
      ctx.beginPath();
      ctx.arc(cx, cy, inner, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.fillStyle = '#3d3730';
      ctx.font = '700 20px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String((options && options.centerValue) || total), cx, cy - 6);
      ctx.fillStyle = '#8a8175';
      ctx.font = '11px ' + FONT;
      ctx.fillText((options && options.centerLabel) || '类型计数', cx, cy + 14);

      /* 图例 */
      var legendX = w - legendW + 6;
      var legendY = cy - data.length * 11 + 4;
      data.forEach(function (item, index) {
        ctx.fillStyle = PALETTE[index % PALETTE.length];
        ctx.beginPath();
        ctx.arc(legendX + 4, legendY + index * 22, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#3d3730';
        ctx.font = '12px ' + FONT;
        ctx.textAlign = 'left';
        ctx.fillText(clipText(ctx, item.label, legendW - 44), legendX + 14, legendY + index * 22 - 1);

        ctx.fillStyle = '#a39a8d';
        ctx.font = '11px ' + FONT;
        ctx.textAlign = 'right';
        ctx.fillText(Math.round((item.value / total) * 100) + '%', w - 6, legendY + index * 22 - 1);
      });
    };
    animate(canvas, (options && options.duration) || 750, canvas._draw);
    bindResize(canvas);
  }

  /* 窗口尺寸变化时按最终状态重绘 */
  function bindResize(canvas) {
    if (canvas._resizeBound) { return; }
    canvas._resizeBound = true;
    var timer = null;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (canvas._draw) { canvas._draw(1); }
      }, 160);
    });
  }

  window.ZJHChart = { bar: bar, line: line, donut: donut };
})();
