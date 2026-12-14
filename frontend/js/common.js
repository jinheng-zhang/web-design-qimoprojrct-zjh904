/* ============================================================
 * 有谱么 APP 一比一复刻 · 公共脚本
 * 姓名：张敬恒  学号：24001010904  课程：高级网页设计 I  时间：2026-12-10
 * 说明：本地 SVG 图标库注入、mock 数据接口封装、Toast、本地存储、通用渲染器
 * ============================================================ */
(function () {
  'use strict';

  /* ============================================================
   * 本地 SVG 图标库（全部手绘 path，零网络依赖）
   * ============================================================ */
  var ICONS = {
    'zj-home': '<path d="M3.5 10.5 12 3l8.5 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/>',
    'zj-discover': '<circle cx="12" cy="12" r="8"/><path d="M8.8 15.2 14.4 9.6"/><path d="M14.4 9.6l2.8-.6-.6 2.8"/>',
    'zj-collect': '<rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9.5 16.5v-6.2a2.5 2.5 0 0 1 5 0v6.2"/>',
    'zj-bean': '<ellipse cx="9.8" cy="9.8" rx="5.2" ry="6"/><ellipse cx="14.2" cy="14.2" rx="5.2" ry="6"/>',
    'zj-me': '<circle cx="12" cy="8.2" r="3.6"/><path d="M5.2 20c.7-3.6 3.5-5.4 6.8-5.4s6.1 1.8 6.8 5.4"/>',
    'zj-bell': '<path d="M6 9.5a6 6 0 0 1 12 0c0 4.8 1.8 5.8 1.8 5.8H4.2S6 14.3 6 9.5"/><path d="M10.2 18.5a2 2 0 0 0 3.6 0"/>',
    'zj-service': '<path d="M4.5 13a7.5 7.5 0 0 1 15 0"/><rect x="3.5" y="12.5" width="3.6" height="5.5" rx="1.8"/><rect x="16.9" y="12.5" width="3.6" height="5.5" rx="1.8"/>',
    'zj-hand': '<path d="M8.6 12.2V7.3a1.4 1.4 0 0 1 2.8 0v4.8"/><path d="M11.4 11.7V5.6a1.4 1.4 0 0 1 2.8 0v6.1"/><path d="M14.2 11.9V7a1.4 1.4 0 0 1 2.8 0v6.2"/><path d="M17 12V9.5a1.35 1.35 0 0 1 2.7 0v4"/><path d="M8.6 12.2 7 10.7a1.5 1.5 0 0 0-2.2 2l2.7 3.6A6 6 0 0 0 12.3 19h1.5a3.2 3.2 0 0 0 3.2-3.2"/>',
    'zj-camera': '<path d="M3.5 8.5h3.2L8.4 6h7.2l1.7 2.5h3.2v10.5H3.5z"/><circle cx="12" cy="13.6" r="3.4"/>',
    'zj-pc': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>',
    'zj-info': '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r="0.5" fill="currentColor" stroke="none"/>',
    'zj-sort': '<path d="M4 6.5h16M4 12h10M4 17.5h6"/><path d="M17.5 13.5V20M14.8 16.7l2.7 2.7 2.7-2.7"/>',
    'zj-clipboard': '<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M8.8 10.5h6.4M8.8 14h4.2"/>',
    'zj-sortupdown': '<path d="M8 4v16M8 4 4.5 7.5M8 4l3.5 3.5"/><path d="M16 20V4M16 20l3.5-3.5M16 20l-3.5-3.5"/>',
    'zj-community': '<circle cx="9" cy="8.2" r="3.2"/><path d="M3.4 19.5c.6-3.2 2.8-4.9 5.6-4.9s5 1.7 5.6 4.9"/><circle cx="16.8" cy="9" r="2.6"/><path d="M15.9 14.8c2.5.3 4.2 1.9 4.7 4.7"/>',
    'zj-heart': '<path d="M12 20.2S4.6 15.7 2.8 11.3A5.3 5.3 0 0 1 12 6.7a5.3 5.3 0 0 1 9.2 4.6c-1.8 4.4-9.2 8.9-9.2 8.9z"/>',
    'zj-bean': '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="2.8" ry="4.2" transform="rotate(22 12 12)"/>',
    'zj-user': '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.6-5.7 7-5.7s6.2 1.9 7 5.7"/>',
    'zj-search': '<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8 21 21"/>',
    'zj-back': '<path d="M14.5 5 8 12l6.5 7"/>',
    'zj-chevron': '<path d="M9 5l7 7-7 7"/>',
    'zj-share': '<path d="M12 3v11"/><path d="M12 3 7.5 7.5M12 3l4.5 4.5"/><path d="M6 12v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7"/>',
    'zj-more': '<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
    'zj-star': '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/>',
    'zj-play': '<path d="M8 5.5 19 12 8 18.5z" fill="currentColor" stroke="none"/>',
    'zj-pause': '<rect x="7" y="5" width="3.4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.6" y="5" width="3.4" height="14" rx="1" fill="currentColor" stroke="none"/>',
    'zj-note': '<path d="M9.5 17.5V5.5l9-2v11"/><ellipse cx="6.8" cy="17.5" rx="2.8" ry="2.2"/><ellipse cx="15.8" cy="13.5" rx="2.8" ry="2.2"/>',
    'zj-music': '<path d="M8 17.5V6l10-2.5V15"/><path d="M8 6l10-2.5"/><ellipse cx="5.2" cy="17.5" rx="2.8" ry="2.2"/><ellipse cx="15.2" cy="15" rx="2.8" ry="2.2"/>',
    'zj-guitar': '<ellipse cx="8" cy="15" rx="4.4" ry="5"/><ellipse cx="14.8" cy="9.4" rx="3.9" ry="4.4"/><rect x="13.6" y="1.6" width="2.6" height="6.4" rx="1" transform="rotate(40 14.9 4.8)"/><circle cx="11.4" cy="12.2" r="1.5"/>',
    'zj-piano': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 6v7.5M12 6v7.5M16 6v7.5"/>',
    'zj-ukulele': '<ellipse cx="9" cy="14.5" rx="4.2" ry="4.8"/><ellipse cx="14.6" cy="9.2" rx="3.4" ry="3.9"/><rect x="13.4" y="1.8" width="2.4" height="5.6" rx="1" transform="rotate(38 14.6 4.6)"/><circle cx="11.6" cy="12.2" r="1.4"/>',
    'zj-drum': '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v8c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M3.5 3.5 6.5 6.5M20.5 3.5 17.5 6.5"/>',
    'zj-metronome': '<path d="M12 4 5.5 20h13z"/><path d="M12 6.5V15"/><path d="M4 20h16"/>',
    'zj-tuner': '<path d="M9.5 4v5.5a2.5 2.5 0 0 0 5 0V4"/><path d="M12 12v7"/><path d="M8.5 19.5h7"/>',
    'zj-chord': '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="8.6" cy="9.4" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.4" cy="9.4" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="14.6" r="1.2" fill="currentColor" stroke="none"/>',
    'zj-plus': '<path d="M12 5v14M5 12h14"/>',
    'zj-minus': '<path d="M5 12h14"/>',
    'zj-settings': '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9 19 19M19 5l-2.1 2.1M7.1 16.9 5 19"/>',
    'zj-clock': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    'zj-fire': '<path d="M12 3c1.2 3.2 4.2 4.6 4.2 8.6a4.2 4.2 0 0 1-8.4 0c0-2.1 1-3.2 1.6-4.2.3 1.3 1 2.1 2 2.1.5 0 1-.4 1.1-1.2C12.2 6.4 12.6 4.8 12 3z"/>',
    'zj-comment': '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4 4v-4H6a2 2 0 0 1-2-2z"/>',
    'zj-chat': '<path d="M20.5 11.5a7.6 7.6 0 0 1-8 7.5 8.6 8.6 0 0 1-3.3-.6L4 20l1.6-4.6A7.2 7.2 0 0 1 4.5 11.5 7.6 7.6 0 0 1 12.5 4a7.6 7.6 0 0 1 8 7.5z"/><path d="M9 11.5h6M9 14.5h4"/>',
    'zj-thumb': '<path d="M7 21V10l4.4-6.5A2 2 0 0 1 15 4.9L14 11h5.3a1.8 1.8 0 0 1 1.75 2.2l-1.6 6.4A2 2 0 0 1 17.4 21z"/><path d="M7 10H4v11h3"/>',
    'zj-calendar': '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M9 14.5l2 2 4-4"/>',
    'zj-close': '<path d="M6 6l12 12M18 6 6 18"/>',
    'zj-check': '<path d="M4.5 12.5 10 18 19.5 6.5"/>',
    'zj-refresh': '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v4h-4"/>',
    'zj-print': '<path d="M6 9V4h12v5"/><rect x="3.5" y="9" width="17" height="7" rx="2"/><path d="M8 13h8v8H8z"/>',
    'zj-transpose': '<path d="M6 8l3-3 3 3M6 16l3 3 3-3"/><path d="M12 5v14"/>',
    'zj-scroll': '<path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 20.5h14" stroke-dasharray="3 3"/>',
    'zj-capo': '<path d="M4 6h16M4 18h16"/><rect x="9" y="7" width="6" height="5" rx="1.6"/>',
    'zj-tempo': '<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4.2-4.2"/><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none"/>',
    'zj-key': '<circle cx="8" cy="8" r="4.2"/><path d="M11 11l8 8M16.5 16.5l2-2M18.8 18.8l2-2"/>',
    'zj-headphone': '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6.5" rx="2"/><rect x="17" y="14" width="4" height="6.5" rx="2"/>',
    'zj-eye': '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    'zj-chart': '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    'zj-trash': '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13a1.5 1.5 0 0 0 1.5 1.4h7A1.5 1.5 0 0 0 17 20l1-13"/>',
    'zj-crown': '<path d="M4 17.5 5.5 8l5 4L12 6.5l1.5 5.5 5-4L20 17.5z"/><path d="M6.5 20.5h11"/>',
    'zj-trophy': '<path d="M8 4h8v4.5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5v1a3.5 3.5 0 0 0 3.5 3.5M16 5.5h3v1a3.5 3.5 0 0 1-3.5 3.5"/><path d="M12 12.5V16M9 20.5h6M10 16h4"/>',
    'zj-edit': '<path d="M4 20l.8-3.8L16.5 4.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L7.8 19.2 4 20z"/>',
    'zj-download': '<path d="M12 4v10"/><path d="M8 10.5l4 4 4-4"/><path d="M5 19h14"/>',
    'zj-signal': '<path d="M4 18.5v-2.2M9 18.5v-5.5M14 18.5V9M19 18.5V5" stroke-width="2.6"/>',
    'zj-wifi': '<path d="M4 9.5a12.5 12.5 0 0 1 16 0"/><path d="M7 13a8.5 8.5 0 0 1 10 0"/><path d="M10 16.4a4.2 4.2 0 0 1 4 0"/><circle cx="12" cy="19.3" r="1.3" fill="currentColor" stroke="none"/>',
    'zj-battery': '<rect x="2.5" y="7.5" width="17" height="9" rx="2.5"/><rect x="4.5" y="9.5" width="9" height="5" rx="1" fill="currentColor" stroke="none"/><path d="M21.8 11v2"/>',
    'zj-mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7.5 12 13.5l8.5-6"/>',
    'zj-phone': '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 5.2h3"/>',
    'zj-lock': '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    'zj-pluscircle': '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2v7.6M8.2 12h7.6"/>',
    'zj-list': '<path d="M8.5 6h12M8.5 12h12M8.5 18h12"/><circle cx="4.4" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.4" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.4" cy="18" r="1.2" fill="currentColor" stroke="none"/>',
    'zj-moon': '<path d="M20.2 13.6A8.6 8.6 0 0 1 10.4 3.8 8.6 8.6 0 1 0 20.2 13.6z"/>',
    'zj-vip': '<path d="M4 17.5 5.5 8l5 4L12 6.5l1.5 5.5 5-4L20 17.5z"/><path d="M6.5 20.5h11"/>',
    'zj-redpack': '<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><circle cx="12" cy="9.5" r="3.4"/><path d="M12 12.9c1.6 1.2 3 1.5 4.6 1.3"/><path d="M8.4 15.8c1.1.7 2.3 1 3.6 1s2.5-.3 3.6-1"/>',
    'zj-doc': '<path d="M6 3.5h8L19 8.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/><path d="M13.5 3.5V9H19"/><path d="M8.8 12.5h6.4M8.8 16h4.2"/>',
    /* 第三方登录品牌图标：实心绘制，去掉描边以保持品牌识别度 */
    'zj-wechat': '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M9.2 3.4c-3.7 0-6.7 2.5-6.7 5.6 0 1.8 1 3.3 2.6 4.4l-.7 2.4 2.6-1.3c.7.2 1.5.3 2.2.3h.4a5.3 5.3 0 0 1-.2-1.4c0-3 2.7-5.4 6.1-5.4h.6c-.7-2.6-3.4-4.6-6.9-4.6zm-2.4 3.1a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9zm4.8 0a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9z"/><path fill="currentColor" stroke="none" d="M17.6 8.9c-3.1 0-5.6 2.1-5.6 4.7s2.5 4.7 5.6 4.7c.7 0 1.4-.1 2-.3l2.2 1.1-.6-2c1.2-.9 2-2.1 2-3.5 0-2.6-2.5-4.7-5.6-4.7zm-1.7 2.5a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6zm3.5 0a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"/>',
    'zj-apple': '<path fill="currentColor" stroke="none" d="M16.4 12.6c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.6.8-3.3.8-.7 0-1.7-.8-2.8-.8-1.5 0-2.8.9-3.6 2.2-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7s1.6.7 2.7.7c1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3-.1 0-2-.8-2-2.4zM14.3 6c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z"/>',
    'zj-qq': '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M12 2.9c-2.5 0-4.2 1.8-4.2 4.2 0 .5-.2 1-.5 1.4-1 1.3-1.7 2.9-1.7 4.5 0 .7.1 1.3.4 1.8-.4.5-.7 1.1-.7 1.7 0 1.2 1.3 2.2 3.2 2.2.5 0 .9 0 1.3-.1.5.2 1 .3 1.7.3h1c.7 0 1.2-.1 1.7-.3.4.1.8.1 1.3.1 1.9 0 3.2-1 3.2-2.2 0-.6-.3-1.2-.7-1.7.3-.5.4-1.1.4-1.8 0-1.6-.7-3.2-1.7-4.5-.3-.4-.5-.9-.5-1.4 0-2.4-1.7-4.2-4.2-4.2zm-1.7 5.2a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9zm3.4 0a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9z"/>',
    'zj-phone-solid': '<path fill="currentColor" stroke="none" d="M8.2 2.6h7.6a1.8 1.8 0 0 1 1.8 1.8v15.2a1.8 1.8 0 0 1-1.8 1.8H8.2a1.8 1.8 0 0 1-1.8-1.8V4.4a1.8 1.8 0 0 1 1.8-1.8zm2.3 2.1a.7.7 0 0 0 0 1.4h3a.7.7 0 0 0 0-1.4h-3zm1.5 13.4a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/>'
  };

  /* 注入 SVG 图标库到文档 */
  function injectIconSprite() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('style', 'display:none');
    svg.setAttribute('aria-hidden', 'true');
    var html = '';
    Object.keys(ICONS).forEach(function (name) {
      html += '<symbol id="' + name + '" viewBox="0 0 24 24">' + ICONS[name] + '</symbol>';
    });
    svg.innerHTML = html;
    document.body.appendChild(svg);
  }

  /* ============================================================
   * 数据接口层
   * 说明：
   *   1. 启动后先探测 /api/health，若后端在线则走 REST 接口；
   *   2. 后端不可用（静态托管、file:// 直接打开）时自动回退 data/*.json，
   *      保证页面在任何环境下都能展示；
   *   3. 接口统一返回 { code, msg, data }，此处解包后交给页面。
   * ============================================================ */
  function fetchFileJSON(url) {
    return fetch(url, { headers: { Accept: 'application/json' } }).then(function (res) {
      if (!res.ok) { throw new Error('接口异常：HTTP ' + res.status); }
      return res.json();
    });
  }

  /* 页面数据文件与 REST 接口的映射表 */
  var API_ROUTES = {
    'data/songs.json': 'songs',
    'data/categories.json': 'categories',
    'data/artists.json': 'artists',
    'data/banners.json': 'banners',
    'data/community.json': 'posts',
    'data/ranking.json': 'ranking',
    'data/user.json': 'user/profile',
    'data/practice.json': 'practice'
  };

  /* 详情接口配置：在线走 /api/{type}/{id}，离线回退同结构静态 JSON */
  var DETAIL_SOURCES = {
    songs: { url: 'data/songs.json', key: 'songs', label: '曲谱' },
    posts: { url: 'data/community.json', key: 'posts', label: '动态' }
  };

  /* 统一超时：后端卡住时不再无限转圈，超时后按 5002 回退 */
  var REQUEST_TIMEOUT = 12000;

  var apiProbePromise = null;
  var apiOnline = false;

  /* 探测后端：只发一次，结果缓存 */
  function probeAPI() {
    if (apiProbePromise) { return apiProbePromise; }
    if (location.protocol === 'file:') {
      apiOnline = false;
      apiProbePromise = Promise.resolve(false);
      return apiProbePromise;
    }
    apiProbePromise = fetch('api/health', { headers: { Accept: 'application/json' } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (json) {
        apiOnline = !!(json && json.code === 0 && json.data && json.data.db === 'connected');
        return apiOnline;
      })
      .catch(function () {
        apiOnline = false;
        return false;
      });
    return apiProbePromise;
  }

  /* ============================================================
   * 统一请求封装
   * 1) 自动附带 Bearer Token（auth:false 的公共接口不带）
   * 2) 12 秒超时：超时中断请求并转成 code=5002 的错误，由调用方决定回退
   * 3) 错误归一：HTTP 状态 + 业务 code + 文案全部挂在 Error 上
   * 4) 请求与响应打印到控制台，便于报告取证
   * ============================================================ */
  function apiRequest(path, options) {
    options = options || {};
    var headers = { Accept: 'application/json' };
    if (options.body !== undefined) { headers['Content-Type'] = 'application/json'; }
    if (options.auth !== false) {
      var saved = store.get('token', '');
      if (saved) { headers.Authorization = 'Bearer ' + saved; }
    }

    var url = 'api/' + String(path).replace(/^\/+/, '');
    var method = options.method || 'GET';
    var timeout = options.timeout === 0 ? 0 : (options.timeout || REQUEST_TIMEOUT);
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = null;

    if (controller && timeout > 0) {
      timer = setTimeout(function () { controller.abort(); }, timeout);
    }

    console.log('[接口] → ' + method + ' /' + url);

    return fetch(url, {
      method: method,
      headers: headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () {
        throw new Error('接口返回不是 JSON（HTTP ' + res.status + '）');
      }).then(function (json) {
        console.log('[接口] ← ' + res.status + ' /' + url, json);
        if (!res.ok || json.code !== 0) {
          var err = new Error(json.message || json.msg || ('接口请求失败：HTTP ' + res.status));
          err.code = json.code;
          err.status = res.status;
          throw err;
        }
        return json.data;
      });
    }).catch(function (err) {
      if (err && err.name === 'AbortError') {
        var timeoutErr = new Error('接口超时（' + Math.round(timeout / 1000) + ' 秒）');
        timeoutErr.code = 5002;
        timeoutErr.status = 0;
        timeoutErr.timeout = true;
        console.error('[接口] 超时 /' + url);
        throw timeoutErr;
      }
      console.error('[接口] 失败 /' + url + '：' + (err && err.message));
      throw err;
    }).then(function (data) {
      if (timer) { clearTimeout(timer); }
      return data;
    }, function (err) {
      if (timer) { clearTimeout(timer); }
      throw err;
    });
  }

  /* 页面统一取数入口：优先接口，失败回退本地 JSON */
  function fetchJSON(url) {
    var route = API_ROUTES[url];
    if (!route) { return fetchFileJSON(url); }
    return probeAPI().then(function (online) {
      if (!online) { return fetchFileJSON(url); }
      return apiRequest(route, { auth: false }).catch(function (err) {
        console.warn('[接口回退] ' + route + '：' + err.message);
        return fetchFileJSON(url);
      });
    });
  }

  /* ============================================================
   * 详情统一入口（2026-12-14 新增）
   * 作用：按 id 取单条数据，在线调用 /api/{type}/{id}，
   *       离线或接口失败时从同结构静态 JSON 里筛出同一条
   * 使用：yoopu.fetchDetail('songs', 3) / yoopu.fetchDetail('posts', 1)
   * 约定：返回 Promise，成功给单条对象，失败给带 code 的 Error
   * ============================================================ */
  function detailFromFile(conf, id) {
    return fetchFileJSON(conf.url).then(function (data) {
      var list = (data && data[conf.key]) || [];
      return list.filter(function (item) { return Number(item.id) === id; })[0] || null;
    });
  }

  function fetchDetail(type, id) {
    var conf = DETAIL_SOURCES[type];
    var targetId = parseInt(id, 10) || 0;
    var source = 'static';

    if (!conf) { return Promise.reject(new Error('未配置的详情类型：' + type)); }
    if (!targetId) { return Promise.reject(new Error(conf.label + '编号无效')); }

    return probeAPI().then(function (online) {
      if (!online) { return detailFromFile(conf, targetId); }
      source = 'api';
      return apiRequest(type + '/' + targetId, { auth: false }).catch(function (err) {
        /* 404 表示确实没有这条数据，不再回退；其余异常（超时、5xx、断网）走静态兜底 */
        if (err.status === 404) { throw err; }
        console.warn('[详情回退] /api/' + type + '/' + targetId + '：' + err.message);
        source = 'static';
        return detailFromFile(conf, targetId);
      });
    }).then(function (item) {
      if (!item) { throw new Error(conf.label + '不存在（id=' + targetId + '）'); }
      console.log('[详情] ' + conf.label + ' #' + targetId + ' ← ' +
        (source === 'api' ? '接口 /api/' + type + '/' + targetId : '静态 ' + conf.url));
      return item;
    });
  }

  /* ============================================================
   * 登录态：令牌与用户信息统一存本地
   * 说明：真实校验在后端，前端只负责携带 Bearer Token；
   *      后端不可用时降级为本地演示账号，便于静态预览。
   * ============================================================ */
  function saveSession(data) {
    store.set('token', data.token || '');
    store.set('user', data.user || null);
    store.set('logged', true);
    if (data.user) { store.set('account', data.user.account); }
  }

  function clearSession() {
    store.set('token', '');
    store.set('user', null);
    store.set('logged', false);
  }

  function currentUser() { return store.get('user', null); }
  function isLogged() { return !!store.get('logged', false) && !!store.get('user', null); }
  function isAdmin() {
    var user = currentUser();
    return !!(user && user.role === 'admin');
  }

  /* 本地演示账号：仅用于静态预览，密码做 base64 简单处理，非真实加密 */
  function encodePwd(pwd) {
    try { return btoa(unescape(encodeURIComponent(String(pwd)))); } catch (err) { return ''; }
  }

  function localAccounts() { return store.get('localAccounts', []); }

  function localRegister(payload) {
    var list = localAccounts();
    var exists = list.some(function (item) { return item.account === payload.account; });
    if (exists) { throw new Error('该账号已在本地注册，请直接登录'); }
    var user = {
      id: 'local-' + Date.now(),
      account: payload.account,
      nickname: payload.nickname || '琴友',
      avatar: 'assets/images/avatar-6.svg',
      instrument: payload.instrument || '木吉他',
      minutes: 0,
      role: 'user',
      status: 1,
      offline: true
    };
    list.push({ account: payload.account, pwd: encodePwd(payload.password), user: user });
    store.set('localAccounts', list);
    saveSession({ token: 'local-' + Date.now(), user: user });
    return { token: 'local', user: user, offline: true };
  }

  function localLogin(account, password) {
    var hit = localAccounts().filter(function (item) { return item.account === account; })[0];
    if (!hit) { throw new Error('本地未找到该账号，请先注册（离线演示模式）'); }
    if (hit.pwd !== encodePwd(password)) { throw new Error('账号或密码错误'); }
    saveSession({ token: 'local-' + Date.now(), user: hit.user });
    return { token: 'local', user: hit.user, offline: true };
  }

  function login(account, password) {
    return probeAPI().then(function (online) {
      if (!online) { return localLogin(account, password); }
      return apiRequest('auth/login', {
        method: 'POST', auth: false,
        body: { account: account, password: password }
      }).then(function (data) {
        saveSession(data);
        return data;
      });
    });
  }

  function register(payload) {
    return probeAPI().then(function (online) {
      if (!online) { return localRegister(payload); }
      return apiRequest('auth/register', {
        method: 'POST', auth: false, body: payload
      }).then(function (data) {
        saveSession(data);
        return data;
      });
    });
  }

  function logout() {
    var done = function () { clearSession(); };
    return probeAPI().then(function (online) {
      if (!online) { done(); return null; }
      return apiRequest('auth/logout', { method: 'POST' }).then(done).catch(done);
    });
  }

  /* ============================================================
   * 验证码登录 / 微信授权登录 / 资料维护
   * 说明：在线走后端接口，离线（静态托管、file://）用本地演示逻辑，
   *      保证四个登录相关页面在没有后端时也能演示完整流程
   * ============================================================ */
  function offlineUser(account, nickname) {
    return {
      id: 'local-' + Date.now(),
      account: account,
      nickname: nickname || ('琴友' + String(account).slice(-4)),
      avatar: 'assets/images/avatar-6.svg',
      instrument: '木吉他',
      minutes: 0,
      location: '地球',
      gender: '保密',
      bio: '',
      role: 'user',
      status: 1,
      offline: true,
      bindings: {
        wechat: /^wx_/.test(String(account)),
        phone: /^1[3-9]\d{9}$/.test(String(account)),
        email: /@/.test(String(account))
      }
    };
  }

  /* 判断账号是否已注册 */
  function checkAccount(account) {
    return probeAPI().then(function (online) {
      if (!online) {
        var exists = localAccounts().some(function (item) { return item.account === account; });
        return { account: account, masked: account, exists: exists, nickname: '', avatar: '' };
      }
      return apiRequest('auth/exists', {
        method: 'POST', auth: false, body: { account: account }
      });
    });
  }

  /* 发送验证码：演示环境后端直接回传验证码 */
  function sendCode(account, scene) {
    return probeAPI().then(function (online) {
      if (!online) {
        return { account: account, masked: account, code: '123456', mock: true, resendAfter: 60, expiresIn: 300 };
      }
      return apiRequest('auth/send-code', {
        method: 'POST', auth: false, body: { account: account, scene: scene || 'login' }
      });
    });
  }

  /* 验证码登录：未注册时由后端自动建号 */
  function loginByCode(account, code) {
    return probeAPI().then(function (online) {
      if (!online) {
        if (String(code).trim() !== '123456') {
          throw new Error('离线演示模式下验证码固定为 123456');
        }
        var hit = localAccounts().filter(function (item) { return item.account === account; })[0];
        var user = hit ? hit.user : offlineUser(account);
        if (!hit) {
          var list = localAccounts();
          list.push({ account: account, pwd: '', user: user });
          store.set('localAccounts', list);
        }
        saveSession({ token: 'local-' + Date.now(), user: user });
        return { token: 'local', user: user, created: !hit, offline: true };
      }
      return apiRequest('auth/login-code', {
        method: 'POST', auth: false, body: { account: account, code: String(code).trim() }
      }).then(function (data) { saveSession(data); return data; });
    });
  }

  /* 微信一键登录：课程环境为模拟授权 */
  function wechatLogin(payload) {
    payload = payload || {};
    return probeAPI().then(function (online) {
      if (!online) {
        var user = offlineUser('wx_demo_904', payload.nickname || '恒星');
        user.bindings.wechat = true;
        saveSession({ token: 'local-' + Date.now(), user: user });
        return { token: 'local', user: user, offline: true };
      }
      return apiRequest('auth/wechat', {
        method: 'POST', auth: false,
        body: { openid: payload.openid || 'wx_demo_904', nickname: payload.nickname || '恒星' }
      }).then(function (data) { saveSession(data); return data; });
    });
  }

  /* 读取当前登录用户的资料（含设备数、绑定状态） */
  function fetchProfile() {
    return probeAPI().then(function (online) {
      if (!online) {
        var user = currentUser();
        if (!user) { throw new Error('未登录'); }
        return Object.assign({}, user, { deviceCount: 1 });
      }
      return apiRequest('me/profile');
    });
  }

  /* 更新资料：成功后同步本地用户缓存，页面其它位置立刻生效 */
  function updateProfile(patch) {
    return probeAPI().then(function (online) {
      if (!online) {
        var user = Object.assign({}, currentUser() || {}, patch);
        store.set('user', user);
        return Object.assign({}, user, { deviceCount: 1 });
      }
      return apiRequest('me/profile', { method: 'PUT', body: patch }).then(function (user) {
        store.set('user', user);
        return user;
      });
    });
  }

  /* 当前登录设备列表 */
  function myDevices() {
    return probeAPI().then(function (online) {
      if (!online) {
        return { count: 1, list: [{ id: 'local-001', name: '当前设备 · 网页端', current: true }] };
      }
      return apiRequest('me/devices');
    });
  }

  /* 注销账号 */
  function deleteAccount() {
    return probeAPI().then(function (online) {
      if (!online) { clearSession(); return null; }
      return apiRequest('me', { method: 'DELETE' }).then(function (data) {
        clearSession();
        return data;
      });
    });
  }

  /* ============================================================
   * 滚动入场：给列表项加淡入上浮动画
   * 用法：yoopu.reveal('.zhangjingheng_vercard')
   * ============================================================ */
  function reveal(selector, root) {
    var items = $$(selector, root);
    if (!items.length) { return; }
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('zjh_in'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('zjh_in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    items.forEach(function (el, index) {
      el.classList.add('zjh_reveal');
      el.style.transitionDelay = Math.min(index * 40, 240) + 'ms';
      observer.observe(el);
    });
  }

  /* 收藏心跳：切换收藏时给按钮加一次脉冲动画 */
  function heartbeat(el) {
    if (!el) { return; }
    el.classList.remove('zjh_beat');
    /* 读取 offsetWidth 强制回流，保证连续点击也能重新播放动画 */
    void el.offsetWidth;
    el.classList.add('zjh_beat');
  }

  /* ============================================================
   * Toast 轻提示
   * ============================================================ */
  var toastTimer = null;
  function toast(message, duration) {
    var el = document.querySelector('.zhangjingheng_toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'zhangjingheng_toast';
      /* 后台等桌面页面没有手机外壳，退化为挂到 body */
      var host = document.querySelector('.zhangjingheng_phone') || document.body;
      host.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('zj_show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('zj_show'); }, duration || 1800);
  }

  /* ============================================================
   * 本地存储封装（收藏夹/登录态/设置/搜索历史）
   * ============================================================ */
  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem('yoopu_' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('yoopu_' + key, JSON.stringify(value)); } catch (err) { /* 隐私模式下忽略 */ }
    }
  };

  /* ============================================================
   * 通用工具函数
   * ============================================================ */
  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  /* 数字格式化：1286000 → 128.6万 */
  function formatCount(num) {
    if (num >= 10000) { return (num / 10000).toFixed(1).replace(/\.0$/, '') + '万'; }
    return String(num);
  }

  /* 分钟格式化：1260 → 21小时 */
  function formatMinutes(minutes) {
    if (minutes >= 60) {
      var h = Math.floor(minutes / 60);
      var m = minutes % 60;
      return h + '小时' + (m > 0 ? m + '分钟' : '');
    }
    return minutes + '分钟';
  }

  /* 秒 → 00:00 计时格式 */
  function formatClock(seconds) {
    var m = Math.floor(seconds / 60);
    var s = Math.floor(seconds % 60);
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }

  /* HTML 转义，防止数据破坏结构 */
  function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* 生成图标标签 */
  function icon(name, extraClass) {
    return '<svg class="zj_ic ' + (extraClass || '') + '" aria-hidden="true"><use href="#' + name + '"/></svg>';
  }

  /* 曲谱列表行（搜索/收藏/分类列表通用渲染器） */
  function songRowHTML(song, keyword) {
    var name = escapeHTML(song.name);
    if (keyword) {
      var safe = escapeHTML(keyword).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      name = name.replace(new RegExp('(' + safe + ')', 'gi'), '<mark>$1</mark>');
    }
    return '<a class="zhangjingheng_search_item" href="song.html?id=' + song.id + '">' +
      '<img src="' + song.cover + '" alt="' + escapeHTML(song.name) + '封面">' +
      '<div class="zj_flex1">' +
      '<div class="zj_ellipsis" style="font-size:15px;font-weight:600">' + name + '</div>' +
      '<div class="zj_text_sm zj_ellipsis">' + escapeHTML(song.artist) + ' · ' + escapeHTML(song.types.join(' / ')) + '</div>' +
      '<div class="zj_text_sm">原调 ' + escapeHTML(song.key) + ' · ' + formatCount(song.views) + '人弹过</div>' +
      '</div>' + icon('zj-chevron', 'zj_ic_sm') + '</a>';
  }

  /* ============================================================
   * 吉他和弦指板图渲染（本地 SVG 绘制，供「图示」显示与和弦查询使用）
   * 指法串格式：x32010（从六弦到一弦，x 为闷音，数字为品位）
   * ============================================================ */
  function chordDiagramHTML(fingering, width, dotColor) {
    width = width || 30;
    var height = Math.round(width * 1.32);
    var padX = 3;
    var topY = 5;
    var strings = 6;
    var frets = 4;
    var innerW = width - padX * 2;
    var innerH = height - topY - 2;
    var stepX = innerW / (strings - 1);
    var stepY = innerH / frets;
    var parts = [];

    parts.push('<line x1="' + padX + '" y1="' + topY + '" x2="' + (width - padX) + '" y2="' + topY + '" stroke="currentColor" stroke-width="3.2"/>');
    for (var f = 1; f <= frets; f++) {
      parts.push('<line x1="' + padX + '" y1="' + (topY + f * stepY) + '" x2="' + (width - padX) + '" y2="' + (topY + f * stepY) + '" stroke="currentColor" stroke-width="0.8" opacity="0.55"/>');
    }
    for (var s = 0; s < strings; s++) {
      parts.push('<line x1="' + (padX + s * stepX) + '" y1="' + topY + '" x2="' + (padX + s * stepX) + '" y2="' + (height - 2) + '" stroke="currentColor" stroke-width="0.8" opacity="0.55"/>');
    }

    var marks = [];
    for (var i = 0; i < strings; i++) {
      var ch = fingering.charAt(i);
      if (ch === 'x' || ch === 'X') {
        parts.push('<text x="' + (padX + i * stepX) + '" y="' + (topY - 1.5) + '" font-size="6" text-anchor="middle" fill="currentColor">×</text>');
      } else {
        var fret = parseInt(ch, 10);
        if (!isNaN(fret) && fret > 0) { marks.push({ string: i, fret: fret }); }
      }
    }

    /* 相邻同品位自动画横按（barre） */
    var barreFrom = -1;
    var barreFret = 0;
    marks.forEach(function (m, idx) {
      if (idx + 1 < marks.length && marks[idx + 1].string === m.string + 1 && marks[idx + 1].fret === m.fret) {
        if (barreFrom === -1) { barreFrom = m.string; barreFret = m.fret; }
      } else {
        if (barreFrom !== -1) {
          var x1 = padX + barreFrom * stepX;
          var x2 = padX + m.string * stepX;
          var y = topY + (barreFret - 0.5) * stepY;
          parts.push('<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="currentColor" stroke-width="' + (width * 0.075) + '" stroke-linecap="round"/>');
          barreFrom = -1;
        }
      }
    });

    marks.forEach(function (m) {
      var cx = padX + m.string * stepX;
      var cy = topY + (m.fret - 0.5) * stepY;
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (width * 0.07) + '" fill="' + (dotColor || 'currentColor') + '"/>');
    });

    return '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  /* 常用吉他和弦指法表（与 data/categories.json 保持一致） */
  var CHORD_SHAPES = {
    C: 'x32010', D: 'xx0232', Dm: 'xx0231', E: '022100', Em: '022000',
    F: '133211', Fmaj7: 'xx3210', G: '320003', G7: '320001', A: 'x02220',
    Am: 'x02210', A7: 'x02020', Bm: 'x24432', B7: 'x21202', C7: 'x32310',
    D7: 'xx0212', E7: '020100'
  };

  /* ============================================================
   * 底部导航激活态（根据当前文件名高亮对应 Tab）
   * ============================================================ */
  function initTabbar() {
    var current = location.pathname.split('/').pop() || 'index.html';
    $$('.zhangjingheng_tabbar_item').forEach(function (item) {
      if (item.getAttribute('href') === current) { item.classList.add('zj_active'); }
    });
  }

  /* ============================================================
   * 状态栏：显示真实当前时间（与截图灵动岛样式配套）
   * ============================================================ */
  function initStatusbarClock() {
    var el = document.querySelector('.zhangjingheng_statusbar_time');
    if (!el) { return; }
    function paint() {
      var d = new Date();
      var h = d.getHours();
      var m = d.getMinutes() < 10 ? '0' + d.getMinutes() : d.getMinutes();
      el.textContent = h + ':' + m;
    }
    paint();
    setInterval(paint, 20000);
  }

  /* ============================================================
   * 启动
   * ============================================================ */
  injectIconSprite();
  initTabbar();
  initStatusbarClock();

  /* 暴露公共 API 给各页面脚本使用 */
  window.yoopu = {
    fetchJSON: fetchJSON,
    fetchDetail: fetchDetail,
    toast: toast,
    store: store,
    $: $,
    $$: $$,
    formatCount: formatCount,
    formatMinutes: formatMinutes,
    formatClock: formatClock,
    escapeHTML: escapeHTML,
    icon: icon,
    songRowHTML: songRowHTML,
    chordDiagramHTML: chordDiagramHTML,
    CHORD_SHAPES: CHORD_SHAPES,
    reveal: reveal,
    heartbeat: heartbeat,
    /* 接口与登录态 */
    api: {
      probe: probeAPI,
      isOnline: function () { return apiOnline; },
      request: apiRequest,
      detail: fetchDetail
    },
    auth: {
      login: login,
      register: register,
      logout: logout,
      currentUser: currentUser,
      isLogged: isLogged,
      isAdmin: isAdmin,
      clear: clearSession,
      /* 三级项目新增：验证码 / 微信 / 资料维护 */
      checkAccount: checkAccount,
      sendCode: sendCode,
      loginByCode: loginByCode,
      wechatLogin: wechatLogin,
      fetchProfile: fetchProfile,
      updateProfile: updateProfile,
      devices: myDevices,
      deleteAccount: deleteAccount
    }
  };
})();
