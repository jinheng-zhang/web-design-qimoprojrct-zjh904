/* ============================================================
 * 有谱么 APP 复刻 · AI 曲谱助手聊天页脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：多轮对话、会话管理、人设切换、Token 计量与请求中断
 * ============================================================ */

(function () {
  'use strict';

  var ai = window.aiCommon;
  var yoopu = window.yoopu;

  var state = {
    sessionId: null,
    persona: 'assistant',
    platform: '',
    busy: false,
    controller: null,
    contextBudget: 4000
  };

  var elBody, elInput, elSend, elSessionList, elEmpty, elUsageFill, elUsageText, elPlatformSelect, elModelLabel;

  /* ============================================================
   * 功能名称：追加一条消息气泡
   * 作用：把用户或模型的消息渲染到消息区
   * 关键实现思路：用户气泡右对齐纯文本，模型气泡走 Markdown 渲染；
   *               返回气泡 DOM 以便流式追加增量内容
   * ============================================================ */
  function appendMessage(role, html, isMarkdown, rawHtml) {
    if (elEmpty) { elEmpty.remove(); elEmpty = null; }

    var wrap = document.createElement('div');
    wrap.className = 'zhangjingheng_ai_msg ' + (role === 'user' ? 'zj_user' : 'zj_bot');

    var avatar = document.createElement('div');
    avatar.className = 'zhangjingheng_ai_avatar';
    avatar.textContent = role === 'user' ? '我' : '谱';

    var bubble = document.createElement('div');
    bubble.className = 'zhangjingheng_ai_bubble';
    /* 三种内容模式：rawHtml = 站内自建的可信 HTML；
       markdown = 模型返回内容经渲染；text = 纯文本需转义 */
    if (isMarkdown) { bubble.innerHTML = html; }
    else if (rawHtml) { bubble.innerHTML = html; }
    else { bubble.textContent = html; }

    wrap.appendChild(avatar);
    wrap.appendChild(bubble);
    elBody.appendChild(wrap);
    elBody.scrollTop = elBody.scrollHeight;

    return bubble;
  }

  /* ============================================================
   * 功能名称：显示「正在思考」
   * 作用：请求等待期间给出加载状态占位
   * 关键实现思路：插入带三个闪烁圆点的占位气泡，返回其 DOM 便于移除
   * ============================================================ */
  function showThinking() {
    var bubble = appendMessage('assistant', '<span class="zhangjingheng_ai_thinking"><i></i><i></i><i></i></span>', false, true);
    /* 返回整条消息容器（含头像），移除时才能不留残影 */
    return bubble.closest('.zhangjingheng_ai_msg') || bubble;
  }

  /* ============================================================
   * 功能名称：发送消息
   * 作用：把用户输入提交到 /api/ai/chat 并渲染模型回复
   * 关键实现思路：先乐观渲染用户气泡，禁用发送按钮；
   *               成功后渲染 Markdown，失败则提示错误信息
   * ============================================================ */
  function sendMessage() {
    if (state.busy) { return; }
    var text = elInput.value.trim();
    if (!text) { return; }

    state.busy = true;
    elSend.disabled = true;
    elSend.innerHTML = '<svg class="zj_ic"><use href="#zj-close"/></svg>';
    elSend.title = '停止';

    appendMessage('user', text, false);
    elInput.value = '';
    elInput.style.height = 'auto';

    var thinking = showThinking();

    ai.request('/api/ai/chat', {
      method: 'POST',
      body: {
        message: text,
        sessionId: state.sessionId,
        platform: state.platform || undefined,
        persona: state.persona
      }
    }).then(function (data) {
      thinking.remove();
      appendMessage('assistant', ai.renderMarkdown(data.reply), true);

      if (data.sessionId) { state.sessionId = data.sessionId; }
      if (data.usage) { updateUsage(data.usage); }

      /* 打印发送给 LLM 的提示词预览，便于报告中取证 */
      console.log('[发送给 LLM 的提示词]', data.promptPreview);
      if (data.mocked) {
        ai.notice('当前为 Mock 模式，请在 backend/.env 中配置 API Key');
      }

      loadSessions();
    }).catch(function (err) {
      thinking.remove();
      appendMessage('assistant', '**请求失败**：' + err.message, true);
      ai.notice(err.message, 'error');
    }).then(function () {
      state.busy = false;
      elSend.disabled = false;
      elSend.innerHTML = '<svg class="zj_ic"><use href="#zj-chevron"/></svg>';
      elSend.title = '发送';
    });
  }

  /* ============================================================
   * 功能名称：更新 Token 计量条
   * 作用：展示当前上下文占用与预算比例
   * 关键实现思路：宽度按百分比计算，超过 80% 时转为警示色
   * ============================================================ */
  function updateUsage(usage) {
    state.contextBudget = usage.budget || state.contextBudget;
    var pct = Math.min(100, usage.percent || 0);
    elUsageFill.style.width = pct + '%';
    elUsageFill.style.background = pct > 80 ? '#e07b3c' : 'var(--zj-red)';
    elUsageText.textContent = usage.tokens + ' / ' + state.contextBudget;
  }

  /* ============================================================
   * 功能名称：加载会话列表
   * 作用：拉取全部会话并渲染，支持点击回放、重命名、删除
   * 关键实现思路：当前会话高亮；重命名用 prompt 收集新标题
   * ============================================================ */
  function loadSessions() {
    ai.request('/api/session').then(function (data) {
      renderSessions(data.list || []);
    }).catch(function (err) {
      console.warn('[会话列表加载失败] ' + err.message);
    });
  }

  /* ============================================================
   * 功能名称：渲染会话列表
   * 作用：生成会话条目 DOM 并绑定交互事件
   * ============================================================ */
  function renderSessions(list) {
    if (!list.length) { elSessionList.innerHTML = ''; return; }

    var html = '';
    list.forEach(function (s) {
      var active = s.id === state.sessionId ? ' zj_active' : '';
      html += '<div class="zhangjingheng_ai_session_item' + active + '" data-id="' + s.id + '">' +
        '<span class="zhangjingheng_ai_session_title" title="' + ai.escapeHTML(s.title) + '">' +
        ai.escapeHTML(s.title) + '</span>' +
        '<button class="zhangjingheng_ai_session_btn zj_rename" data-id="' + s.id + '">重命名</button>' +
        '<button class="zhangjingheng_ai_session_btn zj_del" data-id="' + s.id + '">删除</button>' +
        '</div>';
    });
    elSessionList.innerHTML = html;

    /* 点击条目加载历史消息 */
    yoopu.$$('.zhangjingheng_ai_session_item').forEach(function (item) {
      item.addEventListener('click', function (e) {
        if (e.target.classList.contains('zj_rename') || e.target.classList.contains('zj_del')) { return; }
        loadSession(item.dataset.id);
      });
    });

    /* 重命名 */
    yoopu.$$('.zj_rename').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.dataset.id;
        var title = window.prompt('请输入新的会话标题');
        if (!title) { return; }
        ai.request('/api/session/' + id, { method: 'PATCH', body: { title: title } })
          .then(function () { ai.notice('已重命名'); loadSessions(); })
          .catch(function (err) { ai.notice(err.message, 'error'); });
      });
    });

    /* 删除 */
    yoopu.$$('.zj_del').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.dataset.id;
        if (!window.confirm('确定删除该会话及其全部消息？')) { return; }
        ai.request('/api/session/' + id, { method: 'DELETE' })
          .then(function () {
            if (state.sessionId === Number(id)) {
              state.sessionId = null;
              elBody.innerHTML = '';
              elEmpty = document.createElement('div');
              elEmpty.className = 'zhangjingheng_ai_empty';
              elEmpty.innerHTML = '<svg class="zj_ic"><use href="#zj-note"/></svg>问我任何吉他与曲谱问题<br>例如：C 调音阶怎么按？';
              elBody.appendChild(elEmpty);
            }
            ai.notice('已删除');
            loadSessions();
          })
          .catch(function (err) { ai.notice(err.message, 'error'); });
      });
    });
  }

  /* ============================================================
   * 功能名称：加载历史会话消息
   * 作用：回放某个会话的完整对话
   * 关键实现思路：清空消息区后按 role 逐条渲染
   * ============================================================ */
  function loadSession(id) {
    ai.request('/api/session/' + id + '/messages').then(function (data) {
      state.sessionId = Number(id);
      elBody.innerHTML = '';
      elEmpty = null;

      var list = data.list || [];
      if (!list.length) {
        elEmpty = document.createElement('div');
        elEmpty.className = 'zhangjingheng_ai_empty';
        elEmpty.innerHTML = '<svg class="zj_ic"><use href="#zj-note"/></svg>该会话暂无消息';
        elBody.appendChild(elEmpty);
      }
      list.forEach(function (m) {
        appendMessage(m.role, m.role === 'user' ? m.content : ai.renderMarkdown(m.content), m.role !== 'user');
      });

      loadSessions();
      ai.notice('已加载历史会话');
    }).catch(function (err) {
      ai.notice(err.message, 'error');
    });
  }

  /* ============================================================
   * 功能名称：切换模型平台
   * 作用：把选定平台写入 state，后续请求携带该平台标识
   * 关键实现思路：下拉框 change 事件触发；未配置 Key 的平台加提示
   * ============================================================ */
  function bindPlatformSelect() {
    elPlatformSelect.addEventListener('change', function () {
      state.platform = elPlatformSelect.value;
      var opt = elPlatformSelect.options[elPlatformSelect.selectedIndex];
      elModelLabel.textContent = opt ? opt.textContent : '模型加载中…';
      ai.notice('已切换到 ' + (opt ? opt.textContent : state.platform));
    });
  }

  /* ============================================================
   * 功能名称：绑定人设切换
   * 作用：在通用助手与在线客服人设之间切换
   * 关键实现思路：按钮 data-persona 属性与 state 同步，样式高亮
   * ============================================================ */
  function bindPersona() {
    yoopu.$$('.zhangjingheng_ai_persona button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var persona = btn.dataset.persona;
        if (persona === 'none') {
          /* 「隐藏会话」仅用于收起会话列表区域 */
          var list = document.getElementById('zj_ai_session_list');
          list.style.display = list.style.display === 'none' ? '' : 'none';
          return;
        }
        yoopu.$$('.zhangjingheng_ai_persona button').forEach(function (b) { b.classList.remove('zj_active'); });
        btn.classList.add('zj_active');
        state.persona = persona;
        ai.notice(persona === 'service' ? '已切换为在线客服人设（只回答三类问题）' : '已切换为通用曲谱助手');
      });
    });
  }

  /* ============================================================
   * 功能名称：绑定输入框行为
   * 作用：Enter 发送、Shift+Enter 换行、输入框高度自适应
   * 关键实现思路：keydown 判断 shiftKey；input 事件按内容调整高度
   * ============================================================ */
  function bindInput() {
    elInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    elInput.addEventListener('input', function () {
      this.style.height = 'auto';
      this.style.height = Math.min(110, this.scrollHeight) + 'px';
    });

    elSend.addEventListener('click', function () {
      if (state.busy) {
        ai.notice('请等待当前回答完成');
        return;
      }
      sendMessage();
    });
  }

  /* ============================================================
   * 功能名称：初始化
   * 作用：绑定所有事件、加载平台与会话列表
   * ============================================================ */
  function init() {
    elBody = document.getElementById('zj_ai_body');
    elInput = document.getElementById('zj_ai_input');
    elSend = document.getElementById('zj_ai_send');
    elSessionList = document.getElementById('zj_ai_session_list');
    elEmpty = document.getElementById('zj_ai_empty');
    elUsageFill = document.getElementById('zj_ai_usage_fill');
    elUsageText = document.getElementById('zj_ai_usage_text');
    elPlatformSelect = document.getElementById('zj_ai_platform_select');
    elModelLabel = document.getElementById('zj_ai_model_label');

    bindInput();
    bindPersona();
    bindPlatformSelect();

    ai.loadPlatforms(function (data) {
      var html = '';
      (data.platforms || []).forEach(function (p) {
        var label = p.name + ' · ' + p.model;
        html += '<option value="' + p.code + '">' + ai.escapeHTML(label) + '</option>';
      });
      elPlatformSelect.innerHTML = html;
      if (data.current && data.current.code) {
        state.platform = data.current.code;
        elPlatformSelect.value = data.current.code;
      }
      elModelLabel.textContent = (data.current && data.current.model) ? data.current.model : '未配置模型';
      state.contextBudget = data.contextBudget || 4000;
      elUsageText.textContent = '0 / ' + state.contextBudget;
    });

    loadSessions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
