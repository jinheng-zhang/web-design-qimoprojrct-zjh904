/* ============================================================
 * 有谱么 APP 一比一复刻 · 谱豆页面脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-07
 * 数据接口：data/user.json
 * 功能：谱豆余额、充值入口、赚谱豆任务（练琴打卡/制作曲谱）、
 *       谱豆兑换（会员/现金红包商品卡，余额校验）
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var baseBeans = 0;
  var spentBeans = 0;

  function totalBeans() { return Math.max(baseBeans - spentBeans, 0); }

  function renderBeanNum() {
    yoopu.$('#zhangjingheng_bean_num').textContent = totalBeans();
  }

  /* ============================================================
   * 赚取谱豆任务（截图两行）
   * ============================================================ */
  function renderTasks() {
    var tasks = [
      { icon: 'zj-calendar', cls: 'zj_blue', name: '每日练琴打卡', desc: '每日坚持练琴15分钟1~10谱豆', btn: '去练琴' },
      { icon: 'zj-doc', cls: 'zj_red', name: '制作曲谱', desc: '制作曲谱赚谱豆', btn: '查看规则' }
    ];
    yoopu.$('#zhangjingheng_task_list').innerHTML = tasks.map(function (task) {
      return '<div class="zhangjingheng_taskrow">' +
        '<span class="zhangjingheng_taskrow_icon ' + task.cls + '">' + yoopu.icon(task.icon) + '</span>' +
        '<span class="zj_flex1"><span class="zhangjingheng_taskrow_name" style="display:block">' + task.name + '</span>' +
        '<span class="zhangjingheng_taskrow_desc" style="display:block">' + task.desc + '</span></span>' +
        '<button class="zhangjingheng_taskrow_btn" data-task="' + task.name + '">' + task.btn + '</button></div>';
    }).join('');

    yoopu.$$('#zhangjingheng_task_list [data-task]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.dataset.task === '每日练琴打卡') {
          location.href = 'song.html?id=1';
          return;
        }
        yoopu.toast('制作曲谱规则：上传自制曲谱经审核后可获 50-200 谱豆');
      });
    });
  }

  /* ============================================================
   * 使用谱豆商品卡（截图三张：会员 + 50元/500元现金红包）
   * ============================================================ */
  var goods = [
    { big: '30天', sub: '会员身份', name: '30天会员身份', info: '尽享全部会员功能！', price: 100, theme: 'zj_green', icon: 'zj-vip' },
    { big: '50元', sub: '微信现金红包', name: '50元现金红包', info: '真的微信红包哦！', price: 1000, theme: 'zj_red', icon: 'zj-redpack' },
    { big: '500元', sub: '微信现金红包', name: '500元现金红包', info: '真的微信红包哦！', price: 10000, theme: 'zj_red', icon: 'zj-redpack' }
  ];

  function renderGoods() {
    yoopu.$('#zhangjingheng_goods_list').innerHTML = goods.map(function (good, i) {
      return '<div class="zhangjingheng_good">' +
        '<div class="zhangjingheng_good_banner ' + good.theme + '">' +
        '<b>' + good.big + '</b><span>' + good.sub + '</span>' +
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
        renderBeanNum();
        yoopu.toast('兑换成功：' + good.name);
      });
    });
  }

  /* 充值 / 明细入口 */
  yoopu.$('#zhangjingheng_btn_recharge').addEventListener('click', function () {
    yoopu.toast('充值通道未开放（演示版）');
  });
  yoopu.$('#zhangjingheng_bean_detail').addEventListener('click', function () {
    yoopu.toast('当前共有 ' + totalBeans() + ' 谱豆');
  });

  yoopu.fetchJSON('data/user.json').then(function (data) {
    baseBeans = data.profile.beans;
    renderBeanNum();
    renderTasks();
    renderGoods();
  }).catch(function (err) {
    console.error('user 接口失败', err);
  });
})();
