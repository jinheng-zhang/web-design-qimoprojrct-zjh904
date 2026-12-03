/* ============================================================
 * 有谱么 APP 复刻 · 大模型调用服务
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：统一封装 OpenAI 兼容的 chat/completions 调用
 *       API Key 只从服务端 .env 读取，绝不下发到浏览器
 * ============================================================ */

'use strict';

/* ---------- 内置平台清单：换平台只改 baseURL / model / apiKey 三个值 ---------- */
const PLATFORM_PRESETS = {
  siliconflow: {
    code: 'siliconflow',
    name: '硅基流动 SiliconFlow',
    baseUrlKey: 'SILICONFLOW_BASE_URL',
    modelKey: 'SILICONFLOW_MODEL',
    apiKeyKey: 'SILICONFLOW_API_KEY',
    fallbackBaseUrl: 'https://api.siliconflow.cn/v1',
    fallbackModel: 'deepseek-ai/DeepSeek-V4-Flash'
  },
  qiniu: {
    code: 'qiniu',
    name: '七牛云 AI 推理',
    baseUrlKey: 'QINIU_BASE_URL',
    modelKey: 'QINIU_MODEL',
    apiKeyKey: 'QINIU_API_KEY',
    fallbackBaseUrl: 'https://api.qnaigc.com/v1',
    fallbackModel: 'qiniu/conatus-free'
  }
};

/* ============================================================
 * 功能名称：解析目标平台配置
 * 作用：按平台标识取出 baseURL / model / apiKey
 * 关键实现思路：优先读环境变量，未配置时回落到内置默认值；
 *               LLM_MOCK=1 或未填 Key 时自动切换到 mock 模式
 * ============================================================ */
function resolvePlatform(code) {
  const target = PLATFORM_PRESETS[code] ? code : (process.env.LLM_PLATFORM || 'siliconflow');
  const preset = PLATFORM_PRESETS[target];
  const baseUrl = (process.env[preset.baseUrlKey] || preset.fallbackBaseUrl).replace(/\/+$/, '');
  const model = process.env[preset.modelKey] || preset.fallbackModel;
  const apiKey = process.env[preset.apiKeyKey] || '';
  const mockEnabled = String(process.env.LLM_MOCK || '') === '1';

  return {
    code: target,
    name: preset.name,
    baseUrl: baseUrl,
    model: model,
    apiKey: apiKey,
    mock: mockEnabled || !apiKey,
    /* 对外暴露的公开信息：绝不包含 Key 本身 */
    publicInfo: {
      code: target,
      name: preset.name,
      baseUrl: baseUrl,
      model: model,
      ready: !!apiKey,
      mock: mockEnabled || !apiKey
    }
  };
}

/* ============================================================
 * 功能名称：列出可用平台
 * 作用：为前端下拉框提供平台与模型选项
 * 关键实现思路：返回是否已配置 Key，前端据此置灰未配置的项
 * ============================================================ */
function listPlatforms() {
  const out = [];
  Object.keys(PLATFORM_PRESETS).forEach(function (code) {
    const preset = PLATFORM_PRESETS[code];
    const apiKey = process.env[preset.apiKeyKey] || '';
    out.push({
      code: code,
      name: preset.name,
      model: process.env[preset.modelKey] || preset.fallbackModel,
      baseUrl: process.env[preset.baseUrlKey] || preset.fallbackBaseUrl,
      ready: !!apiKey
    });
  });
  return out;
}

/* ============================================================
 * 功能名称：估算 Token 数
 * 作用：为上下文预算与压缩策略提供依据
 * 关键实现思路：中文按每字 1 token 估算，英文按 4 字符 1 token 估算
 * ============================================================ */
function estimateTokens(text) {
  if (!text) { return 0; }
  const str = String(text);
  const chinese = (str.match(/[一-龥]/g) || []).length;
  const other = str.length - chinese;
  return Math.ceil(chinese + other / 4);
}

/* ============================================================
 * 功能名称：调用大模型（非流式）
 * 作用：向 OpenAI 兼容接口发送 messages，返回 assistant 正文
 * 关键实现思路：使用 AbortController 做超时控制；
 *               将 HTTP 状态码映射为业务错误码并附带中文提示
 * ============================================================ */
async function chat(options) {
  const platform = resolvePlatform(options.platform);
  const messages = options.messages || [];
  const temperature = options.temperature !== undefined ? options.temperature : Number(process.env.LLM_TEMPERATURE || 0.7);
  const maxTokens = options.maxTokens || Number(process.env.LLM_MAX_TOKENS || 2048);
  const timeout = Number(process.env.LLM_TIMEOUT_MS || 60000);

  /* 打印发送给模型的请求体，便于报告中取证 */
  console.log('\n[LLM 请求体] platform=' + platform.code + ' model=' + platform.model);
  console.log(JSON.stringify(messages, null, 2));

  /* ---------- Mock 降级：未配置 Key 时返回本地构造回答 ---------- */
  if (platform.mock) {
    const mockReply = buildMockReply(messages, platform.model);
    console.log('[LLM Mock 返回] ' + mockReply);
    return {
      code: 0,
      msg: 'ok',
      data: {
        content: mockReply,
        model: platform.model,
        platform: platform.code,
        mocked: true,
        usage: { prompt_tokens: estimateTokens(JSON.stringify(messages)), completion_tokens: estimateTokens(mockReply) }
      }
    };
  }

  /* ---------- 真实调用 ---------- */
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, timeout);

  try {
    const resp = await fetch(platform.baseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + platform.apiKey
      },
      body: JSON.stringify({
        model: platform.model,
        messages: messages,
        temperature: temperature,
        max_tokens: maxTokens,
        stream: false
      }),
      signal: controller.signal
    });

    const raw = await resp.text();
    let data = null;
    try { data = JSON.parse(raw); } catch (e) { /* 保留原始文本用于报错 */ }

    if (!resp.ok) {
      const err = mapHttpError(resp.status, platform.code, data);
      console.error('[LLM 失败] ' + resp.status + ' ' + err.msg);
      return err;
    }

    const content = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : '';

    console.log('[LLM 返回] ' + String(content).slice(0, 500));

    return {
      code: 0,
      msg: 'ok',
      data: {
        content: content,
        model: platform.model,
        platform: platform.code,
        mocked: false,
        usage: data.usage || { prompt_tokens: estimateTokens(JSON.stringify(messages)), completion_tokens: estimateTokens(content) }
      }
    };
  } catch (err) {
    const isTimeout = err.name === 'AbortError';
    console.error('[LLM 异常] ' + err.message);
    return {
      code: isTimeout ? 5002 : 5003,
      msg: isTimeout ? ('大模型响应超时（' + timeout + 'ms），请稍后重试') : ('大模型调用失败：' + err.message),
      data: null
    };
  } finally {
    clearTimeout(timer);
  }
}

/* ============================================================
 * 功能名称：HTTP 状态码映射
 * 作用：把 401/402/404/429 等状态翻译成可直接展示给用户的中文提示
 * 关键实现思路：对照网页课堂「报错速查表」逐条对应
 * ============================================================ */
function mapHttpError(status, platformCode, data) {
  const detail = data && data.error && data.error.message ? data.error.message : '';
  const map = {
    401: { code: 5001, msg: 'API Key 无效或未正确携带 Bearer 头，请检查 backend/.env 中的配置' },
    402: { code: 5004, msg: '账户余额不足，请到平台领取认证奖励券或更换平台' },
    403: { code: 5005, msg: '当前平台拒绝访问该模型，请更换模型或平台' },
    404: { code: 5006, msg: '模型名称或 BaseURL 不正确（注意 BaseURL 末尾是否带 /v1）' },
    429: { code: 5007, msg: '请求过于频繁触发限流，请稍候重试' },
    500: { code: 5008, msg: '大模型服务内部错误，请稍后重试' }
  };
  const item = map[status] || { code: 5009, msg: '大模型调用失败（HTTP ' + status + '）' };
  return {
    code: item.code,
    msg: item.msg + (detail ? '：' + detail : ''),
    data: null,
    httpStatus: status,
    platform: platformCode
  };
}

/* ============================================================
 * 功能名称：构造 Mock 回答
 * 作用：未申请 API Key 时也能完整演示交互流程
 * 关键实现思路：按最后一条用户消息的关键词匹配预置答案，
 *               命中不了时回落到通用乐理引导话术
 * ============================================================ */
function buildMockReply(messages, model) {
  const lastUser = [].concat(messages).reverse().find(function (m) { return m.role === 'user'; });
  const question = lastUser ? String(lastUser.content) : '';

  /* 情感分类场景：只要系统提示词里定义了 sentiment 字段，就直接返回合法 JSON，
     避免 Mock 模式因格式不符触发无意义的重试 */
  const sysText = messages.filter(function (m) { return m.role === 'system'; })
    .map(function (m) { return String(m.content); }).join('\n');
  if (/sentiment/i.test(sysText)) {
    return JSON.stringify({
      sentiment: 'positive',
      confidence: 0.86,
      aspects: ['内容质量'],
      entities: [],
      summary: '整体评价正面，未发现明显问题。',
      need_review: false
    });
  }

  const rules = [
    { keys: ['和弦', 'chord'], reply: '以 C 调为例，常用六个和弦是 C（x32010）、G（320003）、D（xx0232）、A（x02220）、E（022100）、Am（x02210）。用 Capo 2 品可以让这些和弦全部横按，更省力。' },
    { keys: ['音阶', '指法', '怎么按'], reply: 'C 大调音阶在吉他上从 6 弦 3 品开始，依次 3-5-7-8-10-12-10-8。练习建议先用节拍器 60 BPM 稳定上行，再逐步提速。' },
    { keys: ['节拍器', 'bpm', '速度'], reply: '节拍器的拍号决定每小节第几拍是重音，4/4 拍常用 down-down-up-up 节奏型。练新曲时先把 BPM 降到能弹对，再往上加。' },
    { keys: ['变调夹', 'capo'], reply: '变调夹会把所有弦整体升高音高。流行弹唱很适合（ capo 2 很多流行歌就能用指法），但指弹、古典不建议，会影响空弦音色。' },
    { keys: ['尤克里里'], reply: '尤克里里是 GCEA 四弦，常用 C、Am、F、G 四个和弦就能弹唱大量流行歌，扫弦节奏用 down-down-up-up。' },
    { keys: ['多久', '新手', '学会'], reply: '以每天 30 分钟计算，简单弹唱曲通常 2 到 4 周能完整弹唱；指弹入门约需 2 到 3 个月。' },
    { keys: ['营业时间', '几点', '开门', '关门'], reply: '本店营业时间为每天 10:00 - 22:00，欢迎到店选购曲谱。' },
    { keys: ['配送', '送到', '快递', '宿舍'], reply: '支持校内配送至宿舍楼，也支持快递发货，下单后 48 小时内寄出。' },
    { keys: ['退换', '退货', '换货'], reply: '支持 7 天无理由退换，虚拟曲谱一经下载不支持退换。' }
  ];

  for (let i = 0; i < rules.length; i++) {
    for (let j = 0; j < rules[i].keys.length; j++) {
      if (question.indexOf(rules[i].keys[j]) !== -1) { return rules[i].reply; }
    }
  }

  if (/json|情感|分类|实体/i.test(question)) {
    return JSON.stringify({
      sentiment: 'positive',
      confidence: 0.86,
      aspects: ['内容质量'],
      entities: [],
      summary: '整体评价正面，未发现明显问题。',
      need_review: false
    });
  }
  return '（当前为 Mock 模式，未配置真实 API Key。）关于「' + question.slice(0, 40) + '」，建议先确认目标曲谱的调式与段落结构，再对照和弦进行练习；你也可以在 backend/.env 中填入硅基流动 Key 后重新提问。';
}

module.exports = {
  chat: chat,
  listPlatforms: listPlatforms,
  resolvePlatform: resolvePlatform,
  estimateTokens: estimateTokens,
  PLATFORM_PRESETS: PLATFORM_PRESETS
};
