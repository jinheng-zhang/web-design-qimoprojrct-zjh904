/* ============================================================
 * 有谱么 APP 一比一复刻 · 个人信息页脚本
 * 姓名：张敬恒 | 学号：24001010904 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 数据接口：data/user.json + 本地存储（用户改过的资料）
 * 功能：头像轮换更换、昵称/所在地/性别/简介编辑（含正则校验）、
 *       账号绑定状态、退出登录、注销账号确认
 * ============================================================ */
(function () {
  'use strict';
  var yoopu = window.yoopu;

  var AVATARS = ['avatar-1.svg', 'avatar-2.svg', 'avatar-3.svg', 'avatar-4.svg', 'avatar-5.svg', 'avatar-6.svg'];
  var FIELD_LABEL = { name: '昵称', location: '所在地', bio: '个人简介', gender: '性别' };
  var FIELD_MAX = { name: 12, location: 12, bio: 30 };
  var GENDERS = ['男', '女', '保密'];

  var profile = {
    name: 'Hengx1ng',
    location: '地球',
    gender: '男',
    bio: '',
    avatar: 'assets/images/avatar-6.svg'
  };

  /* ============================================================
   * 渲染 / 持久化
   * ============================================================ */
  function paint() {
    yoopu.$('#zhangjingheng_pe_name').textContent = profile.name;
    yoopu.$('#zhangjingheng_pe_location').textContent = profile.location;
    yoopu.$('#zhangjingheng_pe_gender').textContent = profile.gender;
    yoopu.$('#zhangjingheng_pe_bio').textContent = profile.bio || '';
    yoopu.$('#zhangjingheng_pe_avatar').src = profile.avatar;
    yoopu.$('#zhangjingheng_pe_avatar').alt = profile.name + '头像';
  }

  function save() {
    yoopu.store.set('profileEdit', profile);
    paint();
  }

  /* ============================================================
   * 底部面板工具
   * ============================================================ */
  function openSheet(innerHTML) {
    var phone = yoopu.$('.zhangjingheng_phone');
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

  /* 文本类字段编辑 */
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
        fail('昵称支持中英文、数字与下划线，2-12 位');
        return;
      }
      profile[field] = value;
      save();
      box.close();
      yoopu.toast(FIELD_LABEL[field] + '已更新');
    });
  }

  /* 性别选择 */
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
        profile.gender = btn.dataset.gender;
        save();
        box.close();
        yoopu.toast('性别已更新为「' + profile.gender + '」');
      });
    });
  }

  /* 头像轮换 */
  function changeAvatar() {
    var current = AVATARS.indexOf(profile.avatar.split('/').pop());
    var next = AVATARS[(current + 1) % AVATARS.length];
    profile.avatar = 'assets/images/' + next;
    save();
    yoopu.toast('已更换头像（本地素材轮换）');
  }

  /* 注销确认 */
  function confirmDelete() {
    var box = openSheet(
      '<div class="zhangjingheng_sheet_title">确定删除账号？</div>' +
      '<p style="text-align:center;font-size:12px;color:var(--zj-ink-3);padding:2px 24px 12px">删除后收藏、练琴记录与本地资料都会被清空，且无法恢复。</p>' +
      '<button class="zhangjingheng_sheet_item zj_danger" id="zhangjingheng_pe_confirm_del">确认删除</button>' +
      '<button class="zhangjingheng_sheet_item" id="zhangjingheng_pe_cancel_del">再想想</button>'
    );

    box.sheet.querySelector('#zhangjingheng_pe_cancel_del').addEventListener('click', box.close);
    box.sheet.querySelector('#zhangjingheng_pe_confirm_del').addEventListener('click', function () {
      Object.keys(localStorage).forEach(function (key) {
        if (key.indexOf('yoopu_') === 0) { localStorage.removeItem(key); }
      });
      box.close();
      yoopu.toast('账号已删除');
      setTimeout(function () { location.href = 'login.html'; }, 800);
    });
  }

  /* ============================================================
   * 事件绑定
   * ============================================================ */
  yoopu.$('#zhangjingheng_btn_back').addEventListener('click', function () { history.back(); });
  yoopu.$('#zhangjingheng_btn_more').addEventListener('click', function () {
    yoopu.toast('账号申诉 / 举报（演示）');
  });
  yoopu.$('#zhangjingheng_pe_avatar_btn').addEventListener('click', changeAvatar);

  yoopu.$$('.zhangjingheng_minerow[data-field]').forEach(function (row) {
    row.addEventListener('click', function () {
      var field = row.dataset.field;
      if (field === 'gender') { editGender(); } else { editText(field); }
    });
  });

  yoopu.$('#zhangjingheng_pe_devices').addEventListener('click', function () {
    yoopu.toast('当前登录设备：手机 / 平板 / 网页端（演示）');
  });
  yoopu.$('#zhangjingheng_pe_wechat').addEventListener('click', function () {
    yoopu.toast('微信已绑定，解绑需验证身份');
  });
  yoopu.$('#zhangjingheng_pe_phone').addEventListener('click', function () {
    yoopu.toast('手机未绑定，绑定后可同步收藏');
  });
  yoopu.$('#zhangjingheng_pe_mail').addEventListener('click', function () {
    yoopu.toast('邮箱未绑定，绑定后可找回密码');
  });

  yoopu.$('#zhangjingheng_pe_logout').addEventListener('click', function () {
    yoopu.auth.logout().then(function () {
      yoopu.toast('已退出登录');
      setTimeout(function () { location.href = 'login.html'; }, 700);
    });
  });
  yoopu.$('#zhangjingheng_pe_delete').addEventListener('click', confirmDelete);

  /* ============================================================
   * 初始化：本地资料优先，其次 user.json
   * ============================================================ */
  var cached = yoopu.store.get('profileEdit', null);
  if (cached) {
    profile = Object.assign(profile, cached);
    paint();
  }

  yoopu.fetchJSON('data/user.json').then(function (data) {
    var base = data.profile;
    if (!cached) {
      profile.name = base.name || profile.name;
      profile.location = base.location || profile.location;
      profile.gender = base.gender || profile.gender;
      profile.bio = base.bio || profile.bio;
      profile.avatar = base.avatar || profile.avatar;
      paint();
    }
  }).catch(function (err) {
    console.error('user 接口失败', err);
  });
})();
