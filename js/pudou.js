/* ============================================================
 * 有谱么 APP 一比一复刻 · 谱豆页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/user.json
 * 功能：每日签到（按日期只可一次）、练琴时长兑换谱豆、任务领取、商城兑换、明细流水
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var baseBeans = 0;
  var earnedBeans = 0;
  var spentBeans = 0;
  var beanLog = [];

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function totalBeans() { return baseBeans + earnedBeans - spentBeans; }

  function renderBeanNum() {
    yoopu.$('#zhangjingheng_bean_num').textContent = totalBeans();
  }

  /* 签到：同日不可重复 */
  function bindCheckin() {
    var btn = yoopu.$('#zhangjingheng_checkin_btn');
    var text = yoopu.$('#zhangjingheng_checkin_text');
    var lastDate = yoopu.store.get('lastCheckinDate', '');
    if (lastDate === today()) {
      btn.textContent = '已签到';
      btn.disabled = true;
      btn.style.background = 'rgba(255,255,255,.35)';
      btn.style.color = '#fff';
      text.textContent = '今日已签到，明天再来领 5 谱豆';
    }
    btn.addEventListener('click', function () {
      if (yoopu.store.get('lastCheckinDate', '') === today()) { return; }
      yoopu.store.set('lastCheckinDate', today());
      earnedBeans += 5;
      addLog('每日签到', 5);
      btn.textContent = '已签到';
      btn.disabled = true;
      btn.style.background = 'rgba(255,255,255,.35)';
      btn.style.color = '#fff';
      text.textContent = '今日已签到，明天再来领 5 谱豆';
      renderBeanNum();
      renderTasks();
      yoopu.toast('签到成功，谱豆 +5');
    });
  }

  /* 练琴时长 → 谱豆（1 分钟 = 1 谱豆） */
  function practiceBeans() {
    return Math.floor(yoopu.store.get('practiceSeconds', 0) / 60);
  }

  function addLog(action, amount) {
    beanLog.unshift({ date: today(), action: action, amount: amount });
    renderBeanLog();
  }

  function renderTasks() {
    var tasks = [
      { icon: 'zj-calendar', name: '每日签到', desc: '坚持打卡领谱豆', amount: 5, key: 'checkin' },
      { icon: 'zj-clock', name: '练琴时长兑换', desc: '已练 ' + practiceBeans() + ' 分钟，可兑换 ' + practiceBeans() + ' 谱豆', amount: practiceBeans(), key: 'practice' },
      { icon: 'zj-share', name: '分享曲谱给好友', desc: '随机获得 5-20 谱豆', amount: 10, key: 'share' },
      { icon: 'zj-user', name: '完善个人资料', desc: '填写乐器与签名', amount: 20, key: 'profile' }
    ];
    var done = yoopu.store.get('beanTasksDone', {});
    yoopu.$('#zhangjingheng_task_list').innerHTML = tasks.map(function (task) {
      var finished = task.key === 'checkin'
        ? yoopu.store.get('lastCheckinDate', '') === today()
        : done[task.key];
      return '<div class="zhangjingheng_taskitem">' +
        '<div class="zhangjingheng_taskitem_icon">' + yoopu.icon(task.icon) + '</div>' +
        '<div class="zj_flex1"><div style="font-size:14px;font-weight:600">' + task.name + '</div>' +
        '<div class="zj_text_sm">' + task.desc + '</div></div>' +
        '<button class="zhangjingheng_taskitem_btn ' + (finished ? 'zj_done' : '') + '" data-task="' + task.key + '" data-amount="' + task.amount + '">' +
        (finished ? '已完成' : '领 +' + task.amount) + '</button></div>';
    }).join('');

    yoopu.$$('#zhangjingheng_task_list [data-task]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.task;
        var amount = parseInt(btn.dataset.amount, 10);
        if (btn.classList.contains('zj_done')) { yoopu.toast('该任务今日已完成'); return; }
        if (amount <= 0) { yoopu.toast('先去曲谱页练一会儿琴吧'); return; }
        if (key === 'checkin') { yoopu.$('#zhangjingheng_checkin_btn').click(); return; }
        var doneMap = yoopu.store.get('beanTasksDone', {});
        doneMap[key] = true;
        yoopu.store.set('beanTasksDone', doneMap);
        if (key === 'practice') {
          /* 兑换后清零练琴计时 */
          yoopu.store.set('practiceSeconds', 0);
        }
        earnedBeans += amount;
        addLog(btn.closest('.zhangjingheng_taskitem').querySelector('div div').textContent, amount);
        renderBeanNum();
        renderTasks();
        yoopu.toast('领取成功，谱豆 +' + amount);
      });
    });
  }

  /* 兑换商城 */
  function renderExchange() {
    var goods = [
      { name: '会员 7 天', desc: '打印曲谱 / 高级功能', price: 300 },
      { name: '会员 30 天', desc: '整月畅用全部功能', price: 1000 },
      { name: '曲谱打印券', desc: '高清打印 10 张', price: 200 },
      { name: '节拍器皮肤', desc: '蹦擦擦节奏音效', price: 150 }
    ];
    yoopu.$('#zhangjingheng_exchange_list').innerHTML = goods.map(function (good, i) {
      return '<div class="zhangjingheng_exchange_item">' +
        '<h5>' + good.name + '</h5><p>' + good.desc + '</p>' +
        '<button data-goods="' + i + '">' + good.price + ' 谱豆兑换</button></div>';
    }).join('');
    yoopu.$$('#zhangjingheng_exchange_list [data-goods]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var good = goods[parseInt(btn.dataset.goods, 10)];
        if (totalBeans() < good.price) {
          yoopu.toast('谱豆不足，还差 ' + (good.price - totalBeans()) + ' 个');
          return;
        }
        spentBeans += good.price;
        addLog('兑换「' + good.name + '」', -good.price);
        renderBeanNum();
        yoopu.toast('兑换成功：' + good.name);
      });
    });
  }

  function renderBeanLog() {
    yoopu.$('#zhangjingheng_bean_log').innerHTML = beanLog.map(function (log) {
      return '<div class="zhangjingheng_beanlog">' +
        '<span>' + yoopu.escapeHTML(log.action) + '</span>' +
        '<span class="zj_text_sm">' + yoopu.escapeHTML(log.date) + '</span>' +
        '<b>' + (log.amount > 0 ? '+' : '') + log.amount + '</b></div>';
    }).join('') || '<div class="zj_empty" style="padding:24px 0"><p>暂无明细</p></div>';
  }

  yoopu.fetchJSON('data/user.json').then(function (data) {
    baseBeans = data.profile.beans;
    beanLog = (data.beansLog || []).map(function (log) {
      return { date: log.date, action: log.action, amount: log.amount };
    });
    renderBeanNum();
    renderBeanLog();
    renderTasks();
    renderExchange();
    bindCheckin();
  }).catch(function (err) {
    console.error('user 接口失败', err);
  });
})();
