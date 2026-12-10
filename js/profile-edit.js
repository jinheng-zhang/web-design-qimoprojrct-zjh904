/* ============================================================
 * 有谱么 APP 一比一复刻 · 个人信息页脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 数据接口：GET /api/me/profile、PUT /api/me/profile、
 *           GET /api/me/devices、DELETE /api/me（离线自动降级本地）
 * 功能：头像选择、昵称/所在地/性别/简介编辑（含正则校验）、
 *       登录设备查看、绑定状态、退出登录、注销账号
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;
  var $ = yoopu.$;

  /* 未登录不允许编辑资料 */
  if (!yoopu.auth.isLogged()) {
    location.replace('login.html');
    return;
  }

  var AVATARS = ['avatar-1.svg', 'avatar-2.svg', 'avatar-3.svg', 'avatar-4.svg', 'avatar-5.svg', 'avatar-6.svg'];
  var FIELD_LABEL = { name: '昵称', location: '所在地', bio: '个人简介', gender: '性别' };
  var FIELD_MAX = { name: 12, location: 12, bio: 30 };
  var FIELD_API = { name: 'nickname', location: 'location', bio: 'bio', gender: 'gender' };
  var GENDERS = ['男', '女', '保密'];

  var profile = {
    name: 'Hengx1ng',
    location: '地球',
    gender: '男',
    bio: '',
    avatar: 'assets/images/avatar-6.svg',
    deviceCount: 1,
    bindings: { wechat: false, phone: false, email: false }
  };

  /* ============================================================
   * 渲染
   * ============================================================ */
  function paint() {
    $('#zhangjingheng_pe_name').textContent = profile.name || '未设置';
    $('#zhangjingheng_pe_location').textContent = profile.location || '地球';
    $('#zhangjingheng_pe_gender').textContent = profile.gender || '保密';
    $('#zhangjingheng_pe_bio').textContent = profile.bio || '';
    $('#zhangjingheng_pe_avatar').src = profile.avatar;
    $('#zhangjingheng_pe_avatar').alt = (profile.name || '用户') + '头像';
    $('#zhangjingheng_pe_device_count').textContent = (profile.deviceCount || 1) + '台设备';
    $('#zhangjingheng_pe_wechat_value').textContent = profile.bindings.wechat ? '已绑定' : '未绑定';
    $('#zhangjingheng_pe_phone_value').textContent = profile.bindings.phone ? '已绑定' : '未绑定';
    $('#zhangjingheng_pe_mail_value').textContent = profile.bindings.email ? '已绑定' : '未绑定';
  }

  /* 后端用户对象 → 页面资料对象 */
  function adopt(data) {
    if (!data) { return; }
    profile.name = data.nickname || profile.name;
    profile.location = data.location || profile.location;
    profile.gender = data.gender || profile.gender;
    profile.bio = data.bio || '';
    profile.avatar = data.avatar || profile.avatar;
    profile.deviceCount = data.deviceCount || 1;
    profile.bindings = data.bindings || profile.bindings;
    paint();
  }

  /* 统一保存：调接口成功后再改本地并渲染 */
  function save(patch, okMessage) {
    return yoopu.auth.updateProfile(patch).then(function (data) {
      adopt(data);
      yoopu.toast(okMessage || '已保存');
      return data;
    });
  }

  /* ============================================================
   * 底部面板工具
   * ============================================================ */
  function openSheet(innerHTML) {
    var phone = $('.zhangjingheng_phone');
    var mask = document.createElement('div');
    mask.className = 'zhangjingheng_mask';
    var sheet = document.createElement('div');
    sheet.className = 'zhangjingheng_sheet';
    sheet.innerHTML = '<div class="zhangjingheng_sheet_grip"></div>' + innerHTML;

    phone.appendChild(mask);
    phone.appendChild(sheet);
    requestAnimationFrame(function () {
      mask.classList.add('zj_show');
      sheet.classList.add('zj_show');
    });

    function close() {
      mask.classList.remove('zj_show');
      sheet.classList.remove('zj_show');
      setTimeout(function () { mask.remove(); sheet.remove(); }, 260);
    }
    mask.addEventListener('click', close);
    return { sheet: sheet, close: close };
  }

  /* ============================================================
   * 文本类字段编辑（昵称 / 所在地 / 简介）
   * ============================================================ */
  function editText(field) {
    var max = FIELD_MAX[field];
    var current = profile[field] || '';
    var box = openSheet(
      '<div class="zhangjingheng_sheet_title">修改' + FIELD_LABEL[field] + '</div>' +
      '<div class="zhangjingheng_pe_form">' +
      '<input class="zhangjingheng_pe_input" id="zhangjingheng_pe_input" maxlength="' + max + '" placeholder="请输入' + FIELD_LABEL[field] + '">' +
      '<p class="zhangjingheng_pe_formtip" id="zhangjingheng_pe_tip">' + max + ' 个字符以内</p></div>' +
      '<button class="zhangjingheng_pe_save" id="zhangjingheng_pe_save">保存</button>'
    );

    var input = box.sheet.querySelector('#zhangjingheng_pe_input');
    var tip = box.sheet.querySelector('#zhangjingheng_pe_tip');
    input.value = current;
    input.focus();

    function fail(message) {
      tip.textContent = message;
      tip.classList.add('zj_error');
    }

    box.sheet.querySelector('#zhangjingheng_pe_save').addEventListener('click', function () {
      var value = input.value.trim();
      if (!value) { fail(FIELD_LABEL[field] + '不能为空'); return; }
      if (value.length > max) { fail('最多 ' + max + ' 个字符'); return; }
      if (field === 'name' && !/^[\u4e00-\u9fa5A-Za-z0-9_]{2,12}$/.test(value)) {
        fail('昵称支持中英文、数字与下划线，2–12 位');
        return;
      }
      var patch = {};
      patch[FIELD_API[field]] = value;
      save(patch, FIELD_LABEL[field] + '已更新').then(function () {
        box.close();
      }).catch(function (err) {
        fail(err.message || '保存失败，请稍后重试');
      });
    });
  }

  /* ============================================================
   * 性别选择
   * ============================================================ */
  function editGender() {
    var box = openSheet(
      '<div class="zhangjingheng_sheet_title">选择性别</div>' +
      GENDERS.map(function (g) {
        return '<button class="zhangjingheng_pe_option' + (g === profile.gender ? ' zj_on' : '') +
          '" data-gender="' + g + '">' + g +
          (g === profile.gender ? yoopu.icon('zj-check', 'zj_ic_sm') : '') + '</button>';
      }).join('')
    );

    box.sheet.querySelectorAll('[data-gender]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        save({ gender: btn.dataset.gender }, '性别已更新为「' + btn.dataset.gender + '」')
          .then(function () { box.close(); })
          .catch(function (err) { yoopu.toast(err.message || '保存失败'); });
      });
    });
  }

  /* ============================================================
   * 头像选择：本地 6 张素材，选中后写库
   * ============================================================ */
  function changeAvatar() {
    var now = profile.avatar.split('/').pop();
    var box = openSheet(
      '<div class="zhangjingheng_sheet_title">更换头像</div>' +
      '<p class="zhangjingheng_sheet_desc">选择一个喜欢的头像，保存后全站同步</p>' +
      '<div class="zj_avatar_grid">' +
      AVATARS.map(function (name) {
        return '<button class="zj_avatar_item' + (name === now ? ' zj_on' : '') + '" data-avatar="' + name + '">' +
          '<img src="assets/images/' + name + '" alt="头像 ' + name + '">' +
          (name === now ? '<span class="zj_avatar_check">' + yoopu.icon('zj-check') + '</span>' : '') +
          '</button>';
      }).join('') +
      '</div>'
    );

    box.sheet.querySelectorAll('[data-avatar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        save({ avatar: 'assets/images/' + btn.dataset.avatar }, '头像已更新')
          .then(function () { box.close(); })
          .catch(function (err) { yoopu.toast(err.message || '头像保存失败'); });
      });
    });
  }

  /* ============================================================
   * 当前登录设备
   * ============================================================ */
  function showDevices() {
    var box = openSheet(
      '<div class="zhangjingheng_sheet_title">当前登录设备</div>' +
      '<p class="zhangjingheng_sheet_desc" id="zhangjingheng_pe_dev_desc">正在读取登录记录…</p>' +
      '<div id="zhangjingheng_pe_dev_list" class="zhangjingheng_pe_devlist"></div>' +
      '<button class="zhangjingheng_sheet_item" id="zhangjingheng_pe_dev_close">知道了</button>'
    );
    box.sheet.querySelector('#zhangjingheng_pe_dev_close').addEventListener('click', box.close);

    yoopu.auth.devices().then(function (data) {
      profile.deviceCount = data.count;
      $('#zhangjingheng_pe_device_count').textContent = data.count + '台设备';
      box.sheet.querySelector('#zhangjingheng_pe_dev_desc').textContent =
        '共 ' + data.count + ' 台设备处于登录状态，最长保留 7 天';
      box.sheet.querySelector('#zhangjingheng_pe_dev_list').innerHTML = data.list.map(function (item) {
        return '<div class="zhangjingheng_pe_devrow' + (item.current ? ' zj_on' : '') + '">' +
          yoopu.icon(item.current ? 'zj-pc' : 'zj-phone', 'zj_ic_sm') +
          '<div class="zj_flex1"><div class="zhangjingheng_pe_devname">' + yoopu.escapeHTML(item.name) + '</div>' +
          '<div class="zhangjingheng_pe_devtime">' +
          (item.createdAt ? yoopu.escapeHTML(String(item.createdAt).slice(5, 16)) + ' 登录' : '本机登录') +
          '</div></div>' +
          (item.current ? '<span class="zj_tag">本次</span>' : '') +
          '</div>';
      }).join('');
    }).catch(function (err) {
      box.sheet.querySelector('#zhangjingheng_pe_dev_desc').textContent = err.message || '读取失败';
    });
  }

  /* ============================================================
   * 绑定状态说明
   * ============================================================ */
  function showBinding(kind) {
    var bound = profile.bindings[kind];
    var label = { wechat: '微信', phone: '手机', email: '邮箱' }[kind];
    var box = openSheet(
      '<div class="zhangjingheng_sheet_title">' + label + (bound ? '已绑定' : '未绑定') + '</div>' +
      '<p class="zhangjingheng_sheet_desc">' +
      (bound
        ? '当前账号已绑定' + label + '，可用于快捷登录与账号找回；解绑需先验证身份。'
        : '绑定' + label + '后可用来快捷登录，也能在忘记密码时找回账号。') +
      '</p>' +
      '<button class="zhangjingheng_sheet_item' + (bound ? '' : ' zj_danger') + '" id="zhangjingheng_pe_bind_action">' +
      (bound ? '解绑' + label : '去绑定' + label) + '</button>' +
      '<button class="zhangjingheng_sheet_item" id="zhangjingheng_pe_bind_cancel">取消</button>'
    );
    box.sheet.querySelector('#zhangjingheng_pe_bind_cancel').addEventListener('click', box.close);
    box.sheet.querySelector('#zhangjingheng_pe_bind_action').addEventListener('click', function () {
      box.close();
      yoopu.toast(bound
        ? '解绑' + label + '需要短信验证，课程演示环境暂未接入'
        : '绑定' + label + '需要第三方授权，课程演示环境暂未接入');
    });
  }

  /* ============================================================
   * 注销确认
   * ============================================================ */
  function confirmDelete() {
    var box = openSheet(
      '<div class="zhangjingheng_sheet_title">确定删除账号？</div>' +
      '<p class="zhangjingheng_sheet_desc">删除后收藏、练琴记录与个人资料都会被清空，且无法恢复。管理员账号不支持自助删除。</p>' +
      '<button class="zhangjingheng_sheet_item zj_danger" id="zhangjingheng_pe_confirm_del">确认删除</button>' +
      '<button class="zhangjingheng_sheet_item" id="zhangjingheng_pe_cancel_del">再想想</button>'
    );

    box.sheet.querySelector('#zhangjingheng_pe_cancel_del').addEventListener('click', box.close);
    box.sheet.querySelector('#zhangjingheng_pe_confirm_del').addEventListener('click', function () {
      var btn = this;
      btn.disabled = true;
      btn.textContent = '正在删除…';
      yoopu.auth.deleteAccount().then(function () {
        Object.keys(localStorage).forEach(function (key) {
          if (key.indexOf('yoopu_') === 0) { localStorage.removeItem(key); }
        });
        box.close();
        yoopu.toast('账号已删除');
        setTimeout(function () { location.href = 'login.html'; }, 800);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = '确认删除';
        yoopu.toast(err.message || '删除失败，请稍后重试');
      });
    });
  }

  /* ============================================================
   * 事件绑定
   * ============================================================ */
  $('#zhangjingheng_btn_back').addEventListener('click', function () {
    if (history.length > 1) { history.back(); } else { location.href = 'mine.html'; }
  });
  $('#zhangjingheng_pe_avatar_btn').addEventListener('click', changeAvatar);

  yoopu.$$('.zhangjingheng_minerow[data-field]').forEach(function (row) {
    row.addEventListener('click', function () {
      var field = row.dataset.field;
      if (field === 'gender') { editGender(); } else { editText(field); }
    });
  });

  $('#zhangjingheng_pe_devices').addEventListener('click', showDevices);
  $('#zhangjingheng_pe_wechat').addEventListener('click', function () { showBinding('wechat'); });
  $('#zhangjingheng_pe_phone').addEventListener('click', function () { showBinding('phone'); });
  $('#zhangjingheng_pe_mail').addEventListener('click', function () { showBinding('email'); });

  $('#zhangjingheng_pe_logout').addEventListener('click', function () {
    this.disabled = true;
    yoopu.auth.logout().then(function () {
      yoopu.toast('已退出登录');
      setTimeout(function () { location.href = 'login.html'; }, 600);
    });
  });
  $('#zhangjingheng_pe_delete').addEventListener('click', confirmDelete);

  /* ============================================================
   * 初始化：先渲染缓存，再拉接口
   * ============================================================ */
  paint();

  yoopu.auth.fetchProfile().then(adopt).catch(function (err) {
    if (err.status === 401 || err.code === 4010) {
      yoopu.auth.clear();
      location.replace('login.html');
      return;
    }
    console.error('资料接口失败', err);
    /* 接口不可用时用本地缓存兜底，页面仍可编辑 */
    var cached = yoopu.auth.currentUser();
    if (cached) {
      adopt({
        nickname: cached.nickname, location: cached.location, gender: cached.gender,
        bio: cached.bio, avatar: cached.avatar, bindings: cached.bindings, deviceCount: 1
      });
    }
  });
})();
