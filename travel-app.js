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
      startDate: input.startDate || today(), charIds: input.charIds || [],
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
        el.style.cssText = 'position:absolute;left:50%;bottom:96px;transform:translateX(-50%);background:rgba(34,52,58,.92);color:#fff;font-size:12px;padding:9px 15px;border-radius:999px;z-index:12000;max-width:80%;text-align:center;line-height:1.5;pointer-events:none;opacity:0;transition:.25s';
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
    },
    openDrawer: function () { var o = $('#setOvl'), d = $('#setD'); if (o) o.classList.add('on'); if (d) d.classList.add('on'); if (window.TVJourney && TVJourney.syncSettings) TVJourney.syncSettings(); },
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
    TV.cur = Store.trip();
    TV.go(TV.cur && TV.cur.step != null ? (TV.cur.step === 'end' ? 'end' : TV.cur.step) : 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
