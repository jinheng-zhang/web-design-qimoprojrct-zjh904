/* ============================================================
 * 有谱么 APP 一比一复刻 · 谱豆页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I
 * 数据接口：data/user.json
 * 功能：谱豆余额、充值入口、每日签到、练琴时长兑换、任务领取、商城兑换、明细流水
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
  function checkinState() {
    var done = yoopu.store.get('lastCheckinDate', '') === today();
    return { done: done };
  }

  function doCheckin() {
    if (checkinState().done) { return; }
    yoopu.store.set('lastCheckinDate', today());
    earnedBeans += 5;
    addLog('每日签到', 5);
    yoopu.toast('签到成功，谱豆 +5');
  }

  /* 练琴时长 → 谱豆（1 分钟 = 1 谱豆） */
  function practiceBeans() {
    return Math.floor(yoopu.store.get('practiceSeconds', 0) / 60);
  }

  function addLog(action, amount) {
    beanLog.unshift({ date: today(), action: action, amount: amount });
    renderBeanLog();
  }

  /* ============================================================
   * 任务列表
   * ============================================================ */
  function renderTasks() {
    var practice = practiceBeans();
    var tasks = [
      { icon: 'zj-calendar', cls: 'zj_blue', name: '每日签到', desc: '坚持打卡领谱豆', amount: 5, key: 'checkin' },
      { icon: 'zj-clock', cls: 'zj_blue', name: '练琴时长兑换', desc: '已练 ' + practice + ' 分钟，可兑换 ' + practice + ' 谱豆', amount: practice, key: 'practice' },
      { icon: 'zj-share', cls: 'zj_green', name: '分享曲谱给好友', desc: '随机获得 5-20 谱豆', amount: 10, key: 'share' },
      { icon: 'zj-user', cls: 'zj_green', name: '完善个人资料', desc: '填写乐器与签名', amount: 20, key: 'profile' }
    ];
    var doneMap = yoopu.store.get('beanTasksDone', {});
    yoopu.$('#zhangjingheng_task_list').innerHTML = tasks.map(function (task) {
      var finished = task.key === 'checkin' ? checkinState().done : !!doneMap[task.key];
      return '<div class="zhangjingheng_taskrow">' +
        '<span class="zhangjingheng_taskrow_icon ' + task.cls + '">' + yoopu.icon(task.icon) + '</span>' +
        '<span class="zj_flex1"><span class="zhangjingheng_taskrow_name" style="display:block">' + task.name + '</span>' +
        '<span class="zhangjingheng_taskrow_desc" style="display:block">' + task.desc + '</span></span>' +
        '<button class="zhangjingheng_taskrow_btn" data-task="' + task.key + '" data-amount="' + task.amount + '"' +
        (finished ? ' style="color:var(--zj-ink-3)"' : ' style="color:var(--zj-red);font-weight:600"') + '>' +
        (finished ? '已完成' : '去完成') + '</button></div>';
    }).join('');

    yoopu.$$('#zhangjingheng_task_list [data-task]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.task;
        var amount = parseInt(btn.dataset.amount, 10);
        if (key === 'checkin') { doCheckin(); renderTasks(); renderBeanNum(); return; }
        var doneMap = yoopu.store.get('beanTasksDone', {});
        if (doneMap[key]) { yoopu.toast('该任务已完成'); return; }
        if (amount <= 0) { yoopu.toast('先去曲谱页练一会儿琴吧'); return; }
        doneMap[key] = true;
        yoopu.store.set('beanTasksDone', doneMap);
        if (key === 'practice') { yoopu.store.set('practiceSeconds', 0); }
        earnedBeans += amount;
        addLog(btn.closest('.zhangjingheng_taskrow').querySelector('.zhangjingheng_taskrow_name').textContent, amount);
        renderTasks();
        renderBeanNum();
        yoopu.toast('领取成功，谱豆 +' + amount);
      });
    });
  }

  /* ============================================================
   * 兑换商城（绿/红商品卡）
   * ============================================================ */
  var goods = [
    { big: '7天', desc: '会员体验卡', name: '会员 7 天', info: '打印曲谱 / 高级功能', price: 300, theme: 'zj_green', icon: 'zj-crown' },
    { big: '30天', desc: '全功能畅用', name: '会员 30 天', info: '整月畅用全部功能', price: 1000, theme: 'zj_red', icon: 'zj-crown' },
    { big: '10张', desc: '高清曲谱打印', name: '曲谱打印券', info: '随时打印随身带', price: 200, theme: 'zj_green', icon: 'zj-print' },
    { big: '限定', desc: '节拍器音效', name: '节拍器皮肤', info: '蹦擦擦节奏音效', price: 150, theme: 'zj_red', icon: 'zj-metronome' }
  ];

  function renderGoods() {
    yoopu.$('#zhangjingheng_goods_list').innerHTML = goods.map(function (good, i) {
      return '<div class="zhangjingheng_good">' +
        '<div class="zhangjingheng_good_banner ' + good.theme + '">' +
        '<b>' + good.big + '</b><span>' + good.desc + '</span>' +
        '<span class="zhangjingheng_good_banner_icon">' + yoopu.icon(good.icon) + '</span>' +
        '</div>' +
        '<div class="zhangjingheng_good_body">' +
        '<h5>' + good.name + '</h5><p>' + good.info + '</p>' +
        '<div class="zhangjingheng_good_buy">' +
        '<span class="zhangjingheng_good_price">' + good.price + '<small> 谱豆</small></span>' +
        '<button class="zhangjingheng_good_btn" data-goods="' + i + '">兑换</button>' +
        '</div></div></div>';
    }).join('');

    yoopu.$$('#zhangjingheng_goods_list [data-goods]').forEach(function (btn) {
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

  /* ============================================================
   * 谱豆明细
   * ============================================================ */
  function renderBeanLog() {
    yoopu.$('#zhangjingheng_bean_log').innerHTML = beanLog.map(function (log) {
      return '<div class="zhangjingheng_taskrow">' +
        '<span class="zhangjingheng_taskrow_icon zj_green">' + yoopu.icon('zj-bean') + '</span>' +
        '<span class="zj_flex1"><span class="zhangjingheng_taskrow_name" style="display:block">' + yoopu.escapeHTML(log.action) + '</span>' +
        '<span class="zhangjingheng_taskrow_desc" style="display:block">' + yoopu.escapeHTML(log.date) + '</span></span>' +
        '<b style="color:' + (log.amount > 0 ? '#3d8a52' : 'var(--zj-red)') + '">' + (log.amount > 0 ? '+' : '') + log.amount + '</b>' +
        '</div>';
    }).join('') || '<div class="zhangjingheng_taskrow"><span class="zj_text_sm" style="padding:6px 2px">暂无明细</span></div>';
  }

  /* 充值入口 */
  yoopu.$('#zhangjingheng_btn_recharge').addEventListener('click', function () {
    yoopu.toast('充值通道未开放（演示版）');
  });

  yoopu.fetchJSON('data/user.json').then(function (data) {
    baseBeans = data.profile.beans;
    beanLog = (data.beansLog || []).map(function (log) {
      return { date: log.date, action: log.action, amount: log.amount };
    });
    renderBeanNum();
    renderTasks();
    renderGoods();
    renderBeanLog();
  }).catch(function (err) {
    console.error('user 接口失败', err);
  });
})();
