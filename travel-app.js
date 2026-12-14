/* 旅行 App —— 核心：存储 / 桥接 / AI / 路由 / 通用组件 */
(function () {
  'use strict';
  var H = (function () { try { return (window.parent && window.parent.__mxgTravelHost) || window.__mxgTravelHost || null; } catch (e) { return window.__mxgTravelHost || null; } })();
  var SCENES = window.TV_SCENES || {};

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid(p) { return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad2(n) { return ('0' + n).slice(-2); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function md(d) { if (!d) return ''; var p = String(d).split('-'); return p.length === 3 ? (+p[1]) + '.' + (+p[2]) : d; }
  var WD = ['日', '一', '二', '三', '四', '五', '六'];
  function parseD(s) { var p = String(s || '').split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d.getTime()) ? null : d; }
  function fmtLong(s) { var d = parseD(s); return d ? (d.getMonth() + 1) + '月' + d.getDate() + '日' : ''; }
  function fmtSub(s) {
    var d = parseD(s); if (!d) return '';
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var dd = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var diff = Math.round((dd - t) / 86400000);
    var w = '周' + WD[d.getDay()];
    if (diff === 0) return w + ' · 今天';
    if (diff === 1) return w + ' · 明天';
    if (diff > 1) return w + ' · 还有 ' + diff + ' 天';
    return w + ' · 已经过去';
  }
  function money(n) { n = Math.round(+n || 0); return n.toLocaleString('zh-CN'); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------------- 存储 ---------------- */
  var KEY = 'mxg_travel_v1';
  var DEFAULT_SET = { img: true, scene: true, every: 5, batch: 2, len: 600, autoMem: true, autoN: 8 };
  var Store = {
    data: { trips: [], pax: {}, settings: clone(DEFAULT_SET), lastId: null },
    load: function () {
      try {
        var raw = localStorage.getItem(KEY);
        if (raw) {
          var d = JSON.parse(raw);
          this.data = Object.assign({ trips: [], pax: {}, settings: clone(DEFAULT_SET), lastId: null }, d);
          this.data.settings = Object.assign(clone(DEFAULT_SET), this.data.settings || {});
        }
      } catch (e) { console.warn('travel load fail', e); }
      return this.data;
    },
    save: function () {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); }
      catch (e) { TV.toast('本地存储已满，图片可能太多；文字进度仍在'); }
    },
    trip: function (id) {
      var idd = id || this.data.lastId;
      return this.data.trips.filter(function (t) { return t.id === idd; })[0] || null;
    },
    upsert: function (t) {
      var i = this.data.trips.findIndex(function (x) { return x.id === t.id; });
      t.updatedAt = Date.now();
      if (i >= 0) this.data.trips[i] = t; else { t.createdAt = Date.now(); this.data.trips.unshift(t); }
      this.data.lastId = t.id; this.save();
    }
  };

  /* ---------------- 角色 / AI / 记忆 ---------------- */
  function chars() { try { return H ? H.getChars() : []; } catch (e) { return []; } }
  function charOf(id) { return chars().filter(function (c) { return c.id === id; })[0] || null; }
  function masksOf(c) { return (c && Array.isArray(c.masks)) ? c.masks.filter(function (m) { return m && m.id; }) : []; }
  function maskOf(t, cid) {
    var c = charOf(cid), list = masksOf(c);
    if (!list.length) return null;
    var id = (t && t.maskIds && t.maskIds[cid]) || '';
    var hit = list.filter(function (m) { return m.id === id; })[0];
    if (hit) return hit;
    var act = list.filter(function (m) { return m.active; })[0];
    return act || list[0];
  }
  function paxInfo(cid, fallbackName) {
    var p = Store.data.pax[cid] || {};
    var c = charOf(cid);
    return {
      cid: cid,
      name: p.name || (c && (c.realName || c.name)) || fallbackName || '',
      gender: p.gender || (c && c.gender) || '',
      idNo: p.idNo || '',
      seat: p.seat || ''
    };
  }
  function savePax(cid, info) { Store.data.pax[cid] = Object.assign(Store.data.pax[cid] || {}, info); Store.save(); }

  var AI = {
    available: function () { return !!(H && H.callAI); },
    cfg: function () { return H && H.apiCfg ? H.apiCfg() : null; },
    chat: async function (system, messages, opts) {
      if (!H || !H.callAI) { var e = new Error('请从麻辣香锅鸡的桌面进入旅行，以使用真实 API'); e.code = 'NO_HOST'; throw e; }
      return await H.callAI(system, messages, opts || {});
    },
    json: async function (system, user, opts) {
      var msgs = Array.isArray(user) ? user : [{ role: 'user', content: user }];
      var raw = await this.chat(system, msgs, opts);
      return parseJSON(raw);
    },
    img: async function (prompt, opts) {
      if (!H || !H.genImage) { var e = new Error('当前环境不支持生图'); e.code = 'NO_IMG'; throw e; }
      return await H.genImage(prompt, opts || {});
    },
    imgs: async function (prompt, opts) {
      if (H && H.genImages) return await H.genImages(prompt, opts || {});
      if (H && H.genImage) return [await H.genImage(prompt, opts || {})];
      var e2 = new Error('当前环境不支持生图'); e2.code = 'NO_IMG'; throw e2;
    },
    memory: function (charIds, text, meta) {
      try { return H && H.pushMemory ? H.pushMemory(charIds, text, meta) : { ok: false }; }
      catch (e) { return { ok: false, error: String(e) }; }
    }
  };

  function parseJSON(raw) {
    if (raw && typeof raw === 'object') return raw;
    var s = String(raw || '').trim();
    s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    var a2 = s.indexOf('['), b2 = s.lastIndexOf(']');
    var useArr = a2 >= 0 && (a < 0 || a2 < a);
    var start = useArr ? a2 : a, end = useArr ? b2 : b;
    if (start >= 0 && end > start) s = s.slice(start, end + 1);
    try { return JSON.parse(s); } catch (e) {
      // 容错：去掉尾逗号
      try { return JSON.parse(s.replace(/,\s*([}\]])/g, '$1')); } catch (e2) {
        var err = new Error('AI 返回不是有效 JSON'); err.raw = raw; throw err;
      }
    }
  }

  /* ---------------- 行程工厂 ---------------- */
  function newTrip(input) {
    var t = {
      id: uid('tr'), no: String(Math.floor(1000 + Math.random() * 9000)),
      dest: input.dest, days: input.days, budget: input.budget, mode: input.mode,
      startDate: input.startDate || today(), charIds: input.charIds || [], maskIds: input.maskIds || {},
      step: 1, status: 'planning',
      talk: [], plan: null, tickets: null, hotel: null,
      shop: { mode: null, lines: [], items: [], total: 0, done: false, summary: '' },
      pack: [], packInit: false,
      road: { round: 0, loc: '', lines: [], opts: [], spotIndex: 0, ended: false, autoMemAt: 0 },
      spots: [], journal: null, memoryWritten: false,
      imgs: [], createdAt: Date.now()
    };
    return t;
  }

  /* ---------------- 路由 ---------------- */
  var STEPS = ['home', 'intake', 'talk', 'plan', 'ticket', 'stay', 'shop', 'shopstory', 'pack', 'road', 'note'];
  var TV = {
    H: H, $: $, $$: $$, esc: esc, uid: uid, pad2: pad2, md: md, money: money, clone: clone,
    fmtLong: fmtLong, fmtSub: fmtSub, masksOf: masksOf, maskOf: maskOf,
    Store: Store, chars: chars, charOf: charOf, paxInfo: paxInfo, savePax: savePax,
    AI: AI, parseJSON: parseJSON, SCENES: SCENES, STEPS: STEPS,
    cur: null, view: null, footerCfg: null,
    V: {},
    newTrip: newTrip,
    on: function (name, fn) { this.V[name] = fn; },
    go: function (i) {
      var t = Store.trip();
      if (i === 'end') { if (t) { t.step = 'end'; Store.upsert(t); } }
      else if (t && typeof i === 'number' && i >= 1) { t.step = i; Store.upsert(t); }
      this.render(typeof i === 'number' ? STEPS[i] : i);
    },
    toast: function (m) {
      var el = $('#tvToast');
      if (!el) {
        el = document.createElement('div'); el.id = 'tvToast';
        el.style.cssText = 'position:absolute;left:50%;bottom:96px;transform:translateX(-50%);background:rgba(42,35,64,.92);color:#fff;font-size:12px;padding:9px 15px;border-radius:999px;z-index:12000;max-width:80%;text-align:center;line-height:1.5;pointer-events:none;opacity:0;transition:.25s';
        $('.phone').appendChild(el);
      }
      el.textContent = m; el.style.opacity = '1';
      clearTimeout(this._tt); this._tt = setTimeout(function () { el.style.opacity = '0'; }, 2400);
    },
    busy: function (on, title, sub) {
      var snap = $('#snap'); if (!snap) return;
      if (on) {
        $('#snapK').textContent = title || 'GENERATING';
        $('#snapT').textContent = sub || '正在调用真实 API…';
        snap.classList.add('on');
      } else snap.classList.remove('on');
    },
    setFooter: function (cfg) {
      this.footerCfg = cfg || {};
      var b = $('#mainBtn'); if (!b) return;
      b.textContent = cfg.text || '继续';
      b.disabled = !!cfg.disabled;
      b.style.display = cfg.hidden ? 'none' : '';
      b.onclick = function () { if (cfg.onClick) cfg.onClick(); };
    },
    render: function (name) {
      var self = this;
      var keep = (this.view === name) ? $('#stage').scrollTop : 0;
      this.view = name;
      var stage = $('#stage'); if (!stage) return;
      stage.scrollTop = 0;
      // 进度
      var idx = STEPS.indexOf(name);
      var filled = name === 'end' ? 10 : Math.max(idx, 0);
      var prog = $('#prog');
      if (prog) $$('i', prog).forEach(function (el, k) { el.classList.toggle('on', k < filled); });
      var n = name === 'home' ? 0 : (name === 'end' ? 10 : Math.min(idx + 1, 10));
      if ($('#stepNow')) $('#stepNow').textContent = pad2(n);
      if ($('#ftStep')) $('#ftStep').textContent = pad2(n) + ' / 10';
      // 关闭可能残留的弹层
      var ov = $('#setOvl'), dr = $('#setD'), sh = $('#sheet');
      if (ov) ov.classList.remove('on'); if (dr) dr.classList.remove('on'); if (sh) sh.classList.remove('on');
      stage.innerHTML = '';
      var sec = document.createElement('section');
      sec.className = 'st on'; sec.dataset.st = name;
      stage.appendChild(sec);
      var fn = this.V[name];
      if (!fn) { sec.innerHTML = '<p class="sub">该板块还在建设中。</p>'; this.setFooter({ text: '返回主页', onClick: function () { self.go(0); } }); return; }
      fn(sec, this.cur);
      if (keep) stage.scrollTop = keep;
    },
    openDrawer: function () { var o = $('#setOvl'), d = $('#setD'); if (o) o.classList.add('on'); if (d) d.classList.add('on'); if (window.TVJourney && TVJourney.syncSettings) TVJourney.syncSettings(); },
    /* ---------------- 日历弹层 ---------------- */
    pickDate: function (cur, cb) {
      var old = $('#calOv'); if (old) old.parentNode.removeChild(old);
      var sel = cur || today();
      var base = parseD(sel) || new Date();
      var vy = base.getFullYear(), vm = base.getMonth();
      var ov = document.createElement('div');
      ov.id = 'calOv'; ov.className = 'calov';
      ov.innerHTML =
        '<div class="calbox" role="dialog" aria-label="选择出发日期">' +
        '<div class="calh"><b>出发日期</b><span id="calNow">' + (fmtLong(sel) ? fmtLong(sel) + ' · ' + fmtSub(sel) : '还没定') + '</span><button class="calx" id="calX" aria-label="关闭">✕</button></div>' +
        '<div class="calm"><button id="calPrev" aria-label="上个月">‹</button><b id="calTitle"></b><button id="calNext" aria-label="下个月">›</button></div>' +
        '<div class="calw">' + ['一', '二', '三', '四', '五', '六', '日'].map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>' +
        '<div class="calg" id="calGrid"></div>' +
        '<div class="calf"><button class="caltoday" id="calToday">今天</button><button class="calok" id="calOk">就是这天</button></div>' +
        '</div>';
      $('.phone').appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add('on'); });
      var grid = $('#calGrid', ov), title = $('#calTitle', ov);
      function paint() {
        title.textContent = vy + '年' + (vm + 1) + '月';
        var first = new Date(vy, vm, 1);
        var lead = (first.getDay() + 6) % 7;
        var days = new Date(vy, vm + 1, 0).getDate();
        var t = new Date(); var tkey = t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate());
        var html = '';
        for (var i = 0; i < lead; i++) html += '<span class="cald out"></span>';
        for (var d = 1; d <= days; d++) {
          var key = vy + '-' + pad2(vm + 1) + '-' + pad2(d);
          var cls = 'cald';
          if (key === sel) cls += ' sel';
          if (key === tkey) cls += ' today';
          if (key < tkey) cls += ' past';
          html += '<span class="' + cls + '" data-d="' + key + '">' + d + '</span>';
        }
        grid.innerHTML = html;
        $$('.cald[data-d]', grid).forEach(function (el) {
          el.onclick = function () {
            sel = el.dataset.d;
            $('#calNow', ov).textContent = fmtLong(sel) + ' · ' + fmtSub(sel);
            paint();
          };
        });
      }
      paint();
      $('#calPrev', ov).onclick = function () { vm--; if (vm < 0) { vm = 11; vy--; } paint(); };
      $('#calNext', ov).onclick = function () { vm++; if (vm > 11) { vm = 0; vy++; } paint(); };
      $('#calToday', ov).onclick = function () {
        var t = new Date(); vy = t.getFullYear(); vm = t.getMonth();
        sel = vy + '-' + pad2(vm + 1) + '-' + pad2(t.getDate());
        $('#calNow', ov).textContent = fmtLong(sel) + ' · ' + fmtSub(sel); paint();
      };
      function close() { ov.classList.remove('on'); setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 260); }
      $('#calX', ov).onclick = close;
      ov.onclick = function (e) { if (e.target === ov) close(); };
      $('#calOk', ov).onclick = function () { close(); if (cb) cb(sel); };
    },
    closeDrawer: function () { var o = $('#setOvl'), d = $('#setD'); if (o) o.classList.remove('on'); if (d) d.classList.remove('on'); }
  };
  window.TV = TV;

  /* ---------------- 启动：挂外壳 ---------------- */
  function boot() {
    Store.load();
    var phone = $('#tvPhone');
    if (!phone) return;
    phone.innerHTML = (window.TV_SHELL_HEAD || '') + '<div id="tvViewHost"></div>' + (window.TV_SHELL_TAIL || '');
    // SHELL_HEAD 以 <main id="stage"> 结尾，TAIL 以 </main> 开头；把 host 放进 main
    var stage = $('#stage');
    var host = $('#tvViewHost');
    if (host && stage) { while (host.firstChild) stage.appendChild(host.firstChild); host.remove(); }
    // 抽屉关闭
    var so = $('#setOvl'), sc = $('#setClose');
    if (so) so.onclick = function () { TV.closeDrawer(); };
    if (sc) sc.onclick = function () { TV.closeDrawer(); };
    // 没有宿主（直接打开 travel.html）时，给一个明确的回桌面入口，别让人卡在这
    if (!H) {
      document.body.classList.add('solo');
      var bar = document.createElement('div');
      bar.className = 'soloBar';
      bar.innerHTML = '<span>独立预览中 · 没读到小手机的角色</span><button id="soloBack">回桌面</button>';
      document.body.appendChild(bar);
      bar.querySelector('#soloBack').onclick = function () { location.href = './index.html'; };
    }
    TV.cur = Store.trip();
    TV.go(TV.cur && TV.cur.step != null ? (TV.cur.step === 'end' ? 'end' : TV.cur.step) : 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
