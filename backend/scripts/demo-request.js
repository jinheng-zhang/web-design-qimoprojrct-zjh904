/* ============================================================
 * 有谱么 APP 复刻 · 演示取证辅助脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 说明：用于在终端触发一次真实的 LLM 调用，
 *       后端终端会同步打印「发送给 LLM 的提示词」与「模型返回」，
 *       供实验报告截图取证。
 * 用法：node demo-request.js "尤克里里C和弦怎么按？"
 * ============================================================ */

'use strict';

/* 取命令行参数，没给就用默认问题 */
const question = process.argv[2] || '尤克里里C和弦怎么按？';

console.log('============================================================');
console.log(' 演示请求：POST http://localhost:8904/api/ai/chat');
console.log(' 问题内容：' + question);
console.log(' 请切换到运行 npm start 的那个终端窗口查看提示词与返回内容');
console.log('============================================================');

fetch('http://localhost:8904/api/ai/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ message: question })
})
  .then(function (res) { return res.json(); })
  .then(function (json) {
    if (!json || json.code !== 0) {
      console.error('[请求失败] ' + (json && json.msg ? json.msg : '未知错误'));
      process.exit(1);
    }
    console.log('');
    console.log('---------------- 以下为前端收到的内容 ----------------');
    console.log(json.data.reply);
    console.log('--------------------------------------------------');
    console.log('[sessionId] ' + json.data.sessionId + '  [tokens] ' + json.data.usage.tokens + '/' + json.data.usage.budget);
  })
  .catch(function (err) {
    console.error('[连接失败] ' + err.message);
    console.error('请确认后端已启动：cd backend && npm start');
    process.exit(1);
  });
