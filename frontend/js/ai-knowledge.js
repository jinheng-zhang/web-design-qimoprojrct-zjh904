/* ============================================================
 * 有谱么 APP 复刻 · 知识库（RAG）页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：文件上传、文档列表、检索测试与带引用来源的知识库问答
 * ============================================================ */

(function () {
  'use strict';

  var ai = window.aiCommon;
  var yoopu = window.yoopu;

  var state = { platform: '', busy: false };

  var elBody, elEmpty, elFile, elUploadBox, elQuestion, elAsk, elPlatformSelect, elModelLabel;

  /* ============================================================
   * 功能名称：渲染文档列表
   * 作用：展示知识库全部文档及解析状态
   * 关键实现思路：状态映射为不同徽章色；删除按钮二次确认
   * ============================================================ */
  function renderDocs(list) {
    if (!list.length) {
      elBody.innerHTML = '<div class="zhangjingheng_ai_empty" id="zj_ai_empty">' +
        '<svg class="zj_ic"><use href="#zj-doc"/></svg>知识库还是空的<br>上传一份曲谱资料开始吧</div>';
      elEmpty = document.getElementById('zj_ai_empty');
      return;
    }

    var html = '<div class="zhangjingheng_ai_doclist">';
    list.forEach(function (d) {
      var badgeClass = d.status === 'ready' ? 'zj_badge_ready'
        : d.status === 'parsing' ? 'zj_badge_parsing'
        : d.status === 'failed' ? 'zj_badge_failed' : 'zj_badge_pending';
      var statusText = d.status === 'ready' ? '已解析'
        : d.status === 'parsing' ? '解析中'
        : d.status === 'failed' ? '解析失败' : '待处理';

      html += '<div class="zhangjingheng_ai_doc" data-id="' + d.id + '">' +
        '<span class="zhangjingheng_ai_docicon"><svg class="zj_ic"><use href="#zj-doc"/></svg></span>' +
        '<span class="zhangjingheng_ai_docinfo">' +
        '<span class="zhangjingheng_ai_docname">' + ai.escapeHTML(d.filename) + '</span>' +
        '<span class="zhangjingheng_ai_docmeta">' +
        ai.formatSize(d.filesize) + ' · ' + d.char_count + ' 字 · ' + d.chunk_count + ' 个分块' +
        (d.remark ? ' · ' + ai.escapeHTML(d.remark) : '') +
        '</span></span>' +
        '<span class="zhangjingheng_ai_badge ' + badgeClass + '">' + statusText + '</span>' +
        '<button class="zhangjingheng_ai_session_btn zj_del" data-id="' + d.id + '">删除</button>' +
        '</div>';
    });
    html += '</div>';
    elBody.innerHTML = html;
    elEmpty = null;

    /* 绑定删除事件 */
    yoopu.$$('.zj_del').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.id;
        if (!window.confirm('确定删除该文档及其全部分块？')) { return; }
        ai.request('/api/knowledge/documents/' + id, { method: 'DELETE' })
          .then(function () { ai.notice('已删除'); loadDocs(); })
          .catch(function (err) { ai.notice(err.message, 'error'); });
      });
    });
  }

  /* ============================================================
   * 功能名称：加载文档列表
   * 作用：从后端拉取知识库文档
   * ============================================================ */
  function loadDocs() {
    ai.request('/api/knowledge/documents').then(function (data) {
      renderDocs(data.list || []);
    }).catch(function (err) {
      console.warn('[文档列表加载失败] ' + err.message);
    });
  }

  /* ============================================================
   * 功能名称：上传文件
   * 作用：以 multipart 形式提交文件到后端
   * 关键实现思路：使用 FormData；上传前提示解析中，上传后刷新列表
   * ============================================================ */
  function uploadFile(file) {
    if (!file) { return; }
    var allowed = ['txt', 'md', 'csv', 'json', 'pdf'];
    var ext = (file.name.split('.').pop() || '').toLowerCase();
    if (allowed.indexOf(ext) === -1) {
      ai.notice('不支持的文件类型，仅支持 ' + allowed.join(' / '), 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      ai.notice('文件超过 5MB 限制', 'error');
      return;
    }

    ai.notice('正在上传并解析：' + file.name);

    var fd = new FormData();
    fd.append('file', file);
    fd.append('remark', '网页上传');

    fetch(ai.BASE + '/api/knowledge/upload', { method: 'POST', body: fd })
      .then(function (res) { return res.json(); })
      .then(function (json) {
        console.log('[上传响应]', json);
        if (!json || json.code !== 0) {
          throw new Error((json && json.msg) || '上传失败');
        }
        ai.notice('上传成功：' + json.data.chunkCount + ' 个分块');
        elFile.value = '';
        loadDocs();
      })
      .catch(function (err) {
        console.error('[上传失败] ' + err.message);
        ai.notice(err.message, 'error');
      });
  }

  /* ============================================================
   * 功能名称：知识库问答
   * 作用：把问题提交到 /api/ai/rag，渲染回答与引用来源
   * 关键实现思路：回答用 Markdown 渲染；引用列表单独渲染为卡片
   * ============================================================ */
  function ask() {
    if (state.busy) { return; }
    var question = elQuestion.value.trim();
    if (!question) { return; }

    state.busy = true;
    elAsk.disabled = true;
    ai.notice('正在检索知识库…');

    ai.request('/api/ai/rag', {
      method: 'POST',
      body: { question: question, topK: 3, platform: state.platform || undefined }
    }).then(function (data) {
      if (elEmpty) { elEmpty.remove(); elEmpty = null; }

      var html = '<div class="zhangjingheng_ai_result">' +
        '<div class="zhangjingheng_ai_result_title">回答</div>' +
        '<div class="zhangjingheng_ai_bubble" style="box-shadow:none;max-width:none">' +
        ai.renderMarkdown(data.answer) + '</div></div>';

      /* 引用来源卡片 */
      if (data.citations && data.citations.length) {
        html += '<div class="zhangjingheng_ai_cites"><div class="zhangjingheng_ai_cites_title">引用来源</div>';
        data.citations.forEach(function (c) {
          html += '<div class="zhangjingheng_ai_cite_item"><b>[' + c.index + ']</b> ' +
            ai.escapeHTML(c.filename) + ' · 第 ' + (c.chunkIndex + 1) + ' 块 · 命中权重 ' + c.score +
            '<br>' + ai.escapeHTML(c.snippet) + '…</div>';
        });
        html += '</div>';
      }

      elBody.insertAdjacentHTML('afterbegin', html);
      elQuestion.value = '';
      elBody.scrollTop = 0;

      if (data.mocked) { ai.notice('当前为 Mock 模式，请配置 API Key'); }
    }).catch(function (err) {
      ai.notice(err.message, 'error');
    }).then(function () {
      state.busy = false;
      elAsk.disabled = false;
    });
  }

  /* ============================================================
   * 功能名称：绑定平台下拉框
   * 作用：切换问答使用的模型平台
   * ============================================================ */
  function bindPlatform() {
    elPlatformSelect.addEventListener('change', function () {
      state.platform = elPlatformSelect.value;
      var opt = elPlatformSelect.options[elPlatformSelect.selectedIndex];
      elModelLabel.textContent = opt ? opt.textContent : 'RAG 检索增强';
    });
  }

  /* ============================================================
   * 功能名称：初始化
   * 作用：绑定上传、提问、拖拽事件并加载初始数据
   * ============================================================ */
  function init() {
    elBody = document.getElementById('zj_ai_body');
    elEmpty = document.getElementById('zj_ai_empty');
    elFile = document.getElementById('zj_ai_file');
    elUploadBox = document.getElementById('zj_ai_uploadbox');
    elQuestion = document.getElementById('zj_ai_question');
    elAsk = document.getElementById('zj_ai_ask');
    elPlatformSelect = document.getElementById('zj_ai_platform_select');
    elModelLabel = document.getElementById('zj_ai_model_label');

    elFile.addEventListener('change', function () {
      uploadFile(elFile.files && elFile.files[0]);
    });

    /* 拖拽上传 */
    ['dragenter', 'dragover'].forEach(function (evt) {
      elUploadBox.addEventListener(evt, function (e) {
        e.preventDefault();
        elUploadBox.classList.add('zj_drag');
      });
    });
    ['dragleave', 'drop'].forEach(function (evt) {
      elUploadBox.addEventListener(evt, function (e) {
        e.preventDefault();
        elUploadBox.classList.remove('zj_drag');
      });
    });
    elUploadBox.addEventListener('drop', function (e) {
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) { uploadFile(files[0]); }
    });

    elQuestion.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); }
    });
    elAsk.addEventListener('click', ask);

    bindPlatform();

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

    loadDocs();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
