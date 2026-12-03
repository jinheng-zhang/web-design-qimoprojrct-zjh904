/* ============================================================
 * 有谱么 APP 复刻 · 评论情感分析页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：调用 /api/ai/review 得到结构化 JSON，
 *       渲染字段视图与原始 JSON、校验重试信息与提示词对比实验
 * ============================================================ */

(function () {
  'use strict';

  var ai = window.aiCommon;
  var yoopu = window.yoopu;

  var state = { platform: '', busy: false };

  var elBody, elEmpty, elText, elAnalyze, elPlatformSelect, elModelLabel;

  /* 示例评论 */
  var SAMPLES = [
    '曲谱排版很清晰，转调后歌词也对得上，好用！',
    '指板图有点小，撑大才能看清，建议优化。',
    '下载后打不开，缓存清空也没用，浪费时间。',
    '节拍器很准，练习效率提高了不少。',
    '希望增加更多古典吉他独奏谱。'
  ];

  /* ============================================================
   * 功能名称：渲染结构化结果
   * 作用：把后端返回的 JSON 结果渲染成字段视图 + 原始 JSON
   * 关键实现思路：情感极性映射中英文与徽章类名；
   *               实体数组转成可读文本；置信度用进度条呈现
   * ============================================================ */
  function renderResult(data) {
    if (elEmpty) { elEmpty.remove(); elEmpty = null; }

    var r = data.result;
    var sentClass = 'zj_sent_' + r.sentiment;
    var sentText = { positive: '正面 positive', neutral: '中性 neutral', negative: '负面 negative' }[r.sentiment] || r.sentiment;
    var entityText = (r.entities && r.entities.length)
      ? r.entities.map(function (e) { return e.name + '(' + e.type + ')'; }).join('、')
      : '无';

    var html = '<div class="zhangjingheng_ai_result">' +
      '<div class="zhangjingheng_ai_result_title">' +
      '<svg class="zj_ic zj_ic_sm"><use href="#zj-chart"/></svg>结构化分析结果</div>' +

      '<div class="zhangjingheng_ai_field"><label>情感极性</label><span class="' + sentClass + '">' + sentText + '</span></div>' +
      '<div class="zhangjingheng_ai_field"><label>置信度</label><span>' + r.confidence.toFixed(2) +
      '（' + (r.confidence < 0.6 ? '低于 0.60 阈值，强制标记人工复核'
        : r.need_review ? '虽高于 0.60 阈值，但模型判定内容偏中性，仍建议人工确认'
        : '高于 0.60 阈值，自动通过') + '）</span></div>' +
      '<div class="zhangjingheng_ai_field"><label>涉及维度</label><span>' + ai.escapeHTML((r.aspects || []).join('、')) + '</span></div>' +
      '<div class="zhangjingheng_ai_field"><label>实体抽取</label><span>' + ai.escapeHTML(entityText) + '</span></div>' +
      '<div class="zhangjingheng_ai_field"><label>摘要</label><span>' + ai.escapeHTML(r.summary) + '</span></div>' +
      '<div class="zhangjingheng_ai_field"><label>人工复核</label><span>' + (r.need_review ? '需要（need_review = true）' : '不需要（need_review = false）') + '</span></div>' +

      '<div style="margin-top:10px;font-size:11.5px;color:var(--zj-ink-3)">原始 JSON 输出</div>' +
      '<div class="zhangjingheng_ai_json">' +
      ai.escapeHTML(JSON.stringify(r, null, 2)) +
      '</div>' +

      '<div style="margin-top:8px;font-size:11px;color:var(--zj-ink-3)">' +
      '模型：' + ai.escapeHTML(data.model || '—') +
      ' · 校验重试：' + (data.retryCount || 0) + ' 次' +
      (data.fallback ? ' · 已使用本地兜底结果' : '') +
      (data.mocked ? ' · Mock 模式' : '') +
      '</div></div>';

    elBody.insertAdjacentHTML('afterbegin', html);
    elBody.scrollTop = 0;
  }

  /* ============================================================
   * 功能名称：执行分析
   * 作用：提交评论到后端并渲染结果
   * 关键实现思路：请求期间禁用按钮；失败时给出错误提示
   * ============================================================ */
  function analyze() {
    if (state.busy) { return; }
    var text = elText.value.trim();
    if (!text) { ai.notice('请输入评论内容', 'error'); return; }

    state.busy = true;
    elAnalyze.disabled = true;
    ai.notice('正在分析…');

    ai.request('/api/ai/review', {
      method: 'POST',
      body: { text: text, platform: state.platform || undefined }
    }).then(function (data) {
      renderResult(data);
      if (data.mocked) { ai.notice('当前为 Mock 模式，请配置 API Key'); }
    }).catch(function (err) {
      ai.notice(err.message, 'error');
    }).then(function () {
      state.busy = false;
      elAnalyze.disabled = false;
    });
  }

  /* ============================================================
   * 功能名称：提示词对比实验
   * 作用：用不同 system prompt 问同一问题，对比输出差异
   * 关键实现思路：调用 /api/ai/compare，结果并排渲染为对比卡片
   * ============================================================ */
  function runCompare() {
    var question = elText.value.trim() || SAMPLES[0];
    ai.notice('正在对比三种提示词…');

    ai.request('/api/ai/compare', {
      method: 'POST',
      body: { question: question, platform: state.platform || undefined }
    }).then(function (data) {
      if (elEmpty) { elEmpty.remove(); elEmpty = null; }

      var html = '<div class="zhangjingheng_ai_result">' +
        '<div class="zhangjingheng_ai_result_title">提示词对比实验</div>' +
        '<div class="zhangjingheng_ai_field"><label>问题</label><span>' + ai.escapeHTML(data.question) + '</span></div>' +
        '</div>';

      (data.variants || []).forEach(function (v) {
        html += '<div class="zhangjingheng_ai_compare">' +
          '<div class="zhangjingheng_ai_compare_label">' + ai.escapeHTML(v.label) + '</div>' +
          '<div class="zhangjingheng_ai_compare_text">' + ai.renderMarkdown(v.content) + '</div>' +
          '</div>';
      });

      elBody.insertAdjacentHTML('afterbegin', html);
      elBody.scrollTop = 0;
    }).catch(function (err) {
      ai.notice(err.message, 'error');
    });
  }

  /* ============================================================
   * 功能名称：填入示例评论
   * 作用：随机取一条示例填入输入框，方便快速测试
   * ============================================================ */
  function fillSample() {
    var idx = Math.floor(Math.random() * SAMPLES.length);
    elText.value = SAMPLES[idx];
    elText.focus();
  }

  /* ============================================================
   * 功能名称：初始化
   * 作用：绑定事件并加载平台列表
   * ============================================================ */
  function init() {
    elBody = document.getElementById('zj_ai_body');
    elEmpty = document.getElementById('zj_ai_empty');
    elText = document.getElementById('zj_ai_text');
    elAnalyze = document.getElementById('zj_ai_analyze');
    elPlatformSelect = document.getElementById('zj_ai_platform_select');
    elModelLabel = document.getElementById('zj_ai_model_label');

    elAnalyze.addEventListener('click', analyze);
    document.getElementById('zj_ai_sample').addEventListener('click', fillSample);
    document.getElementById('zj_ai_compare_btn').addEventListener('click', runCompare);

    elText.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); analyze(); }
    });

    elPlatformSelect.addEventListener('change', function () {
      state.platform = elPlatformSelect.value;
      var opt = elPlatformSelect.options[elPlatformSelect.selectedIndex];
      elModelLabel.textContent = opt ? opt.textContent : '结构化 JSON 输出';
    });

    ai.loadPlatforms(function (data) {
      var html = '';
      (data.platforms || []).forEach(function (p) {
        html += '<option value="' + p.code + '">' + ai.escapeHTML(p.name + ' · ' + p.model) + '</option>';
      });
      elPlatformSelect.innerHTML = html;
      if (data.current && data.current.code) {
        state.platform = data.current.code;
        elPlatformSelect.value = data.current.code;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
