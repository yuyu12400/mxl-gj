/* 旅行 App —— 出发前流程：home/intake/talk/plan/ticket/stay/shop/shopstory/pack */
(function () {
  'use strict';
  var TV = window.TV, $ = TV.$, $$ = TV.$$, esc = TV.esc, pad2 = TV.pad2, md = TV.md, money = TV.money;
  var SCENES = TV.SCENES;

  function paint(root) {
    $$('.sc[data-sc]', root || document).forEach(function (el) {
      var k = el.dataset.sc;
      if (SCENES[k] && !el.innerHTML.trim()) el.innerHTML = SCENES[k];
    });
  }
  TV.paintScenes = paint;

  function face(cid, me) {
    var name = me ? '你' : (TV.paxInfo(cid).name || '?');
    var hue = me ? ['#cbbfe8', '#5c4c8c'] : hueFor(cid);
    var ch = esc((name || '?').slice(0, 1));
    return '<span class="face"><i style="background:linear-gradient(135deg,' + hue[0] + ',' + hue[1] + ')">' + ch + '</i>' + esc(name) + '</span>';
  }
  function hueFor(id) {
    var pal = [['#ecd7f2', '#7a5f9b'], ['#cfd6f2', '#4f5288'], ['#ddd3f0', '#66588f'], ['#d7d3ef', '#5b5588'], ['#e7d8f2', '#7a5f88']];
    var h = 0; String(id).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
    return pal[h % pal.length];
  }
  TV.hueFor = hueFor;

  function aiErr(e) {
    var m = (e && e.message) || String(e);
    if (e && e.code === 'NO_API') m = 'API 还没配好：去主 App 的 API 设置填地址、密钥和模型。';
    TV.busy(false); TV.toast(m);
    return m;
  }

  /* ============ 主页 ============ */
  TV.on('home', function (sec) {
    var all = TV.Store.data.trips;
    var notes = all.reduce(function (n, t) { return n + (t.spots || []).filter(function (s) { return s.text || s.note; }).length + (t.journal ? 1 : 0); }, 0);
    var imgs = all.reduce(function (n, t) { return n + (t.imgs || []).length; }, 0);
    sec.innerHTML =
      '<span class="eyebrow">MY JOURNEYS</span>' +
      '<h1 class="h1">走过的<br><span class="thin">和要走的</span></h1>' +
      '<div class="stats"><div><b>' + all.length + '</b><span>趟旅程</span></div>' +
      '<div><b>' + notes + '</b><span>篇手账</span></div>' +
      '<div><b>' + imgs + '</b><span>张插图</span></div></div>' +
      '<div id="tvTripList"></div>' +
      '<button class="new-trip" id="tvNew">＋ 新的旅程</button>' +
      (notes ? '<div class="jrnl"><div class="jh"><b>最近的手账</b><span>' + notes + ' NOTES</span></div><div class="jrow" id="tvRecent"></div></div>' : '');
    var list = $('#tvTripList', sec);
    if (!all.length) {
      list.innerHTML = '<div class="strip" style="margin:6px 0 4px"><span class="dot"></span>还没有旅程，点下面开一趟。</div>';
    } else {
      list.innerHTML = all.map(function (t) {
        var done = t.status === 'done' || t.step === 'end';
        var pct = done ? 100 : Math.round((Math.max(t.step, 1)) / 10 * 100);
        var stTxt = done ? ((t.spots || []).length + ' 个地点 · 手账已归档') : stepLabel(t.step);
        var sc = (t.plan && t.plan.sceneKey) || 'sea';
        return '<button class="trip" data-id="' + t.id + '">' +
          '<div class="thumb"><span class="tn">NO.' + esc(t.no) + '</span><div class="sc" data-sc="' + esc(sc) + '"></div></div>' +
          '<div class="tc"><div class="tr"><b>' + esc(t.dest) + '</b><span class="pct"' + (done ? ' style="color:var(--lilac-d)"' : '') + '>' + pct + '%</span></div>' +
          '<div class="tm">' + md(t.startDate) + ' · ' + t.days + ' 天 · ' + (done ? '已完成' : '准备中') + '</div>' +
          '<div class="tbar"><i style="width:' + pct + '%;' + (done ? 'background:linear-gradient(90deg,var(--lilac),var(--mint))' : '') + '"></i></div>' +
          '<div class="tst">' + esc(stTxt) + '</div></div></button>';
      }).join('');
      $$('.trip', list).forEach(function (b) {
        b.onclick = function () {
          var t = TV.Store.trip(b.dataset.id); TV.cur = t;
          if (t.step === 'end' || t.status === 'done') TV.go('note');
          else TV.go(t.step || 1);
        };
      });
    }
    var rc = $('#tvRecent', sec);
    if (rc) {
      var cards = [];
      all.forEach(function (t) {
        (t.spots || []).forEach(function (s) { if (s.text || s.note) cards.push({ t: t, s: s }); });
      });
      rc.innerHTML = cards.slice(-6).reverse().map(function (c) {
        var img = (c.s.imgs && c.s.imgs[0]) || (c.t.imgs || [])[0];
        var sc = img && img.sceneKey ? img.sceneKey : 'oldtown';
        return '<button class="jcard" data-id="' + c.t.id + '"><div class="ph">' +
          (img && img.src ? '<img src="' + esc(img.src) + '" style="width:100%;height:100%;object-fit:cover">' : '<div class="sc" data-sc="' + esc(sc) + '"></div>') +
          '</div><div class="jt"><div class="jd">' + md(c.s.date) + '</div><div class="jn">' + esc(c.s.name) + '</div></div></button>';
      }).join('');
      $$('.jcard', rc).forEach(function (b) { b.onclick = function () { var t = TV.Store.trip(b.dataset.id); TV.cur = t; TV.go('note'); }; });
    }
    $('#tvNew', sec).onclick = function () { TV.cur = null; TV.draft = { mode: 'auto', charIds: [], maskIds: {}, days: 4, budget: 3000, startDate: TV.Store.data.lastDate || '' }; TV.go(1); };
    paint(sec);
    TV.setFooter({ hidden: true });
  });

  function stepLabel(i) {
    return ['', '填写目的地', '和角色议事', '确认行程', '订票', '订住宿', '采购', '采购正文', '准备出发', '旅程正文中', '做手账'][i] || '继续';
  }

  /* ============ 1 新建 ============ */
  TV.on('intake', function (sec) {
    var d = TV.draft || (TV.cur ? cloneTripDraft(TV.cur) : { mode: 'auto', charIds: [] });
    TV.draft = d;
    var all = TV.chars();
    sec.innerHTML =
      '<span class="eyebrow">NEW TRIP</span><h1 class="h1" style="font-size:28px">去哪，去几天？</h1>' +
      '<div class="inbox"><div class="top"><div class="lbl"><span>DESTINATION / 目的地</span><em>可随时改</em></div>' +
      '<input class="big-in" id="destIn" placeholder="厦门" autocomplete="off" value="' + esc(d.dest || '') + '"></div>' +
      '<div class="bot"><div><span class="k">DAYS / 几天</span><input id="daysIn" inputmode="numeric" value="' + (d.days || 4) + '"></div>' +
      '<div><span class="k">BUDGET / 预算 元</span><input id="budIn" inputmode="numeric" value="' + (d.budget || 3000) + '"></div></div>' +
      '<button type="button" class="daterow" id="dateBtn"><span class="k">DEPART / 出发日期</span>' +
      '<span class="dv" id="dateVal">' + (d.startDate ? '<b>' + esc(TV.fmtLong(d.startDate)) + '</b><em>' + esc(TV.fmtSub(d.startDate)) + '</em>' : '<b class="ph">选一个日子</b><em>点这里翻日历</em>') + '</span>' +
      '<i class="calic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3.5" y="5.5" width="17" height="15" rx="4.5"/><path d="M3.5 10.4h17M8.4 3.4v4M15.6 3.4v4"/><circle cx="12" cy="15.3" r="1.7"/></svg></i></button></div>' +
      '<div class="chips">' + ['泉州', '平潭', '青岛', '东山岛', '大理', '威海'].map(function (c) { return '<button class="chip" type="button">' + c + '</button>'; }).join('') + '</div>' +
      '<div class="sech"><b>和谁一起</b><em id="castN">还没选</em></div>' +
      '<div id="charPick" class="faces pickfaces"></div>' +
      '<div id="maskPick" class="maskbox"></div>' +
      '<div class="strip" style="margin-top:15px"><span class="dot"></span>怎么去 · <b>按距离自动建议</b>，也可以自己定</div>' +
      '<div class="modes" id="modes">' +
      modeBtn('auto', '自动', '按距离和时长挑', d.mode) +
      modeBtn('train', '火车', '稳定 · 可看风景', d.mode) +
      modeBtn('air', '飞机', '快 · 适合远途', d.mode) +
      modeBtn('car', '自驾', '灵活 · 一路玩', d.mode) +
      '</div>' +
      '<p class="sub">定了之后会一次生成：行程、酒店候选（含房型）、推荐物品；票和采购在后面分步确认。</p>';

    var cp = $('#charPick', sec);
    if (!all.length) {
      cp.innerHTML = '<span class="sub">没读到角色。请确认是从麻辣香锅鸡桌面进入；也可以先只和「你」出发。</span>';
      d.charIds = d.charIds || [];
    } else {
      cp.innerHTML = all.map(function (c) {
        var on = d.charIds.indexOf(c.id) >= 0;
        var col = hueFor(c.id);
        var av = c.avatar
          ? '<img src="' + esc(c.avatar) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">'
          : '';
        return '<button type="button" class="cpill' + (on ? ' on' : '') + '" data-id="' + esc(c.id) + '" aria-pressed="' + on + '">' +
          '<i class="cp-av" style="background:linear-gradient(135deg,' + col[0] + ',' + col[1] + ')">' + av + '<b class="cp-fb">' + esc((c.name || '?').slice(0, 1)) + '</b></i>' +
          '<span class="cp-nm">' + esc(c.name) + '</span>' + (on ? '<b class="cp-ok">✓</b>' : '') + '</button>';
      }).join('');
      $$('.cpill', cp).forEach(function (b) {
        b.onclick = function () {
          var id = b.dataset.id, i = d.charIds.indexOf(id);
          if (i >= 0) d.charIds.splice(i, 1); else {
            d.charIds.push(id);
            var c = TV.charOf(id), mks = TV.masksOf(c);
            if (mks.length) { var act = mks.filter(function (m) { return m.active; })[0] || mks[0]; d.maskIds[id] = act.id; }
          }
          TV.render('intake');
        };
      });
    }
    // 多面具：选中的角色在胶囊下方选这次用哪个身份
    var mp = $('#maskPick', sec);
    var multi = (d.charIds || []).map(function (id) { return TV.charOf(id); }).filter(function (c) { return c && TV.masksOf(c).length > 1; });
    if (mp) {
      if (multi.length) {
        mp.innerHTML = multi.map(function (c) {
          var mks = TV.masksOf(c), cur = TV.maskOf(d, c.id);
          return '<div class="mkrow" data-cid="' + esc(c.id) + '">' +
            '<div class="mkh"><b>' + esc(c.name) + '</b><span>这次以哪个面具同行</span></div>' +
            '<div class="mks">' + mks.map(function (m) {
              return '<button type="button" class="mkchip' + (cur && cur.id === m.id ? ' on' : '') + '" data-cid="' + esc(c.id) + '" data-mid="' + esc(m.id) + '">' + esc(m.name) + '</button>';
            }).join('') + '</div></div>';
        }).join('');
        $$('.mkchip', mp).forEach(function (b) {
          b.onclick = function () {
            d.maskIds[b.dataset.cid] = b.dataset.mid;
            if (TV.cur) { TV.cur.maskIds = TV.cur.maskIds || {}; TV.cur.maskIds[b.dataset.cid] = b.dataset.mid; TV.Store.upsert(TV.cur); }
            $$('.mkchip', mp).forEach(function (x) { x.classList.toggle('on', x === b); });
          };
        });
      } else mp.innerHTML = '';
    }
    var cnEl = $('#castN', sec);
    if (cnEl) cnEl.textContent = (d.charIds || []).length ? ((d.charIds.length + 1) + ' 人同行') : '只有你一个';
    $('#destIn', sec).oninput = function () { d.dest = this.value.trim(); refreshBtn(); };
    $('#daysIn', sec).oninput = function () { d.days = Math.max(1, parseInt(this.value, 10) || 1); };
    $('#budIn', sec).oninput = function () { d.budget = Math.max(0, parseInt(this.value, 10) || 0); };
    $('#dateBtn', sec).onclick = function () {
      TV.pickDate(d.startDate || TV.Store.data.lastDate || '', function (val) {
        d.startDate = val;
        TV.Store.data.lastDate = val; TV.Store.save();
        var box = $('#dateVal', sec);
        if (box) box.innerHTML = '<b>' + esc(TV.fmtLong(val)) + '</b><em>' + esc(TV.fmtSub(val)) + '</em>';
        $('#dateBtn', sec).classList.add('set');
      });
    };
    if (d.startDate) $('#dateBtn', sec).classList.add('set');
    $$('.chip', sec).forEach(function (c) {
      c.onclick = function () { d.dest = c.textContent; TV.render('intake'); };
    });
    $$('#modes .mode', sec).forEach(function (m) {
      m.onclick = function () { d.mode = m.dataset.m; TV.render('intake'); };
    });
    function refreshBtn() { TV.setFooter({ text: '开始议事', disabled: !d.dest, onClick: next }); }
    async function next() {
      if (!d.dest) return;
      var di = $('#daysIn', sec), bi = $('#budIn', sec);
      if (di && di.value) d.days = Math.max(1, parseInt(di.value, 10) || 4);
      if (bi && bi.value) d.budget = Math.max(0, parseInt(bi.value, 10) || 0);
      if (!d.days) d.days = 4;
      if (!d.budget) d.budget = 3000;
      if (!d.startDate) d.startDate = new Date().toISOString().slice(0, 10);
      TV.Store.data.lastDate = d.startDate;
      var t = TV.cur;
      if (!t) { t = TV.newTrip({ dest: d.dest, days: d.days, budget: d.budget, mode: d.mode, startDate: d.startDate, charIds: d.charIds, maskIds: d.maskIds }); TV.cur = t; }
      else { Object.assign(t, { dest: d.dest, days: d.days, budget: d.budget, mode: d.mode, startDate: d.startDate, charIds: d.charIds, maskIds: d.maskIds || {} }); }
      TV.Store.upsert(t);
      TV.go(2);
      if (!t.talk || !t.talk.length) await TVJourney.openingTalk(t);
    }
    refreshBtn();
    paint(sec);
  });
  function cloneTripDraft(t) { return { dest: t.dest, days: t.days, budget: t.budget, mode: t.mode, startDate: t.startDate, charIds: (t.charIds || []).slice(), maskIds: Object.assign({}, t.maskIds || {}) }; }
  function modeBtn(m, b, s, cur) {
    var ic = {
      auto: '<path d="M12 2.6v3.2M12 18.2v3.2M2.6 12h3.2M18.2 12h3.2"/><circle cx="12" cy="12" r="3.4"/>',
      train: '<rect x="5" y="3.4" width="14" height="13.2" rx="3"/><path d="M5 10h14M9 20l1.4-3.4M15 20l-1.4-3.4"/>',
      air: '<path d="M3 13.4l18-6.8-4.5 12.8-3.6-4.4-4.2 1.5.7-4.1z"/>',
      car: '<path d="M4.2 16.4V13l1.9-4.6h11.8L19.8 13v3.4"/><path d="M4.2 13h15.6"/><circle cx="7.6" cy="17.6" r="1.4"/><circle cx="16.4" cy="17.6" r="1.4"/>'
    }[m];
    return '<button class="mode" data-m="' + m + '" aria-pressed="' + (cur === m) + '"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">' + ic + '</svg>' +
      '<div class="tx"><b>' + b + '</b><span>' + s + '</span></div></button>';
  }

  /* ============ 2 议事 ============ */
  TV.on('talk', function (sec, t) {
    sec.innerHTML = '<span class="eyebrow">议事 · ' + (t.charIds.length + 1) + ' 人在场</span><h2 class="h2">先说清楚要什么</h2>' +
      '<div class="faces" id="talkFaces">' + t.charIds.map(function (id) { return face(id); }).join('') + face(null, true) + '</div>' +
      '<div id="lines" style="margin-top:8px"></div>' +
      '<div class="typed"><input id="talkIn" placeholder="插一句：预算、节奏、必去的地方…" autocomplete="off"><button id="talkGo">说</button></div>';
    var box = $('#lines', sec);
    function draw() {
      box.innerHTML = (t.talk || []).map(function (l) {
        var me = l.w === 'me';
        var nm = me ? '你' : (TV.paxInfo(l.cid).name || l.n || '角色');
        return '<div class="line" data-who="' + (me ? 'me' : 'a') + '"><div class="who"><b>' + esc(nm) + '</b><em>' + esc(l.tm || '') + '</em></div><p>' + esc(l.text) + '</p></div>';
      }).join('');
      box.scrollTop = box.scrollHeight;
    }
    draw();
    async function send() {
      var inp = $('#talkIn', sec), v = inp.value.trim(); if (!v) return;
      t.talk.push({ w: 'me', text: v, tm: hhmm() }); inp.value = ''; TV.Store.upsert(t); draw();
      await TVJourney.talkReply(t, v, draw);
    }
    $('#talkGo', sec).onclick = send;
    $('#talkIn', sec).addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
    TV.setFooter({
      text: t.plan ? '方案已生成 · 去确认' : '聊好了，生成行程方案',
      disabled: !t.talk || t.talk.length < 1,
      onClick: async function () {
        if (t.plan) { TV.go(3); return; }
        await TVJourney.makePlan(t);
      }
    });
  });
  function hhmm() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  TV.hhmm = hhmm;

  /* ============ 3 行程方案 ============ */
  TV.on('plan', function (sec, t) {
    var p = t.plan || {};
    sec.innerHTML = '<span class="eyebrow">定稿 · 一次生成</span><h2 class="h2">他们给的方案</h2>' +
      '<p class="sub">行程、酒店候选、要带的东西来自同一次推理；可在这一步先记住，票和房间后面逐项确认。</p>' +
      '<div class="board">' +
      cell('DEST', t.dest) + cell('DAYS', pad2(t.days)) + cell('预算', money(t.budget)) +
      cell('交通', { auto: '自动', train: '火车', air: '飞机', car: '自驾' }[resolved(t)]) +
      '<div class="cell wide"><span>TRIP NO. / 出发日</span><b>' + esc(t.no) + ' · ' + md(t.startDate) + '</b></div></div>' +
      (p.title ? '<h3 class="tv-h3">' + esc(p.title) + '</h3>' : '') +
      '<div class="days" id="planDays">' + ((p.days || []).map(function (d, i) {
        return '<div class="day"><span class="n">D' + (i + 1) + '</span><div class="c"><b>' + esc(d.t || d.title || '') + '</b><p>' + esc(d.p || d.desc || '') + '</p></div></div>';
      }).join('') || '<p class="sub">暂无行程，返回议事重新生成。</p>') + '</div>' +
      '<div class="rule"></div><span class="eyebrow">PACK SUGGEST · 同批清单</span>' +
      '<div class="bagrow">' + ((p.packs || []).map(function (x) { var n = typeof x === 'string' ? x : x.n; return '<span>' + esc(n) + '</span>'; }).join('') || '<span>生成时会给出建议物品</span>') + '</div>' +
      (p.budgetTip ? '<div class="strip" style="margin-top:12px"><span class="dot"></span>' + esc(p.budgetTip) + '</div>' : '');
    TV.setFooter({ text: '确认，去开票', onClick: function () { TV.go(4); } });
    paint(sec);
  });
  function cell(k, v) { return '<div class="cell"><span>' + k + '</span><b>' + esc(v) + '</b></div>'; }
  function resolved(t) {
    if (t.mode && t.mode !== 'auto') return t.mode;
    return (t.plan && t.plan.modeSuggest) || 'air';
  }
  TV.resolvedMode = resolved;

  /* ============ 4 票 ============ */
  var VEH = {
    air: '<svg viewBox="0 0 40 16"><path d="M1.4 10.3c0-.6.5-1 1-1h3.4l3.6-2.8c.4-.3.9-.4 1.4-.4h16.6c1 0 2 .4 2.7 1.1l2 1.9h5.3c.6 0 1 .4 1 1v1.2c0 .6-.5 1-1 1H2.4c-.6 0-1-.4-1-1z" fill="#2a2340"/><circle cx="17.4" cy="8.6" r=".72" fill="#fff"/><circle cx="20.2" cy="8.6" r=".72" fill="#fff"/><circle cx="23" cy="8.6" r=".72" fill="#fff"/></svg>',
    train: '<svg viewBox="0 0 38 17"><path d="M2.2 11.6V7.1c0-1.5 1.1-2.6 2.6-2.6h21.4c1.6 0 2.7.6 3.6 1.8l3.4 4.2c.4.5.7 1.1.7 1.8v1.2c0 .6-.5 1-1 1H3.1c-.5 0-1-.4-1-1z" fill="#2a2340"/><rect x="6.4" y="6.6" width="5.8" height="3.4" rx="1" fill="#fff" opacity=".88"/><rect x="13.6" y="6.6" width="5.8" height="3.4" rx="1" fill="#fff" opacity=".88"/><circle cx="9.6" cy="14.2" r="1.7" fill="#2a2340"/><circle cx="28.4" cy="14.2" r="1.7" fill="#2a2340"/></svg>',
    car: '<svg viewBox="0 0 38 17"><path d="M2.4 12.2v-2.6c0-.6.2-1.1.5-1.5l2.3-2.9c.5-.7 1.3-1.1 2.2-1.1h10.9c.9 0 1.7.4 2.3 1l3.1 3.4h9.2c.9 0 1.6.7 1.6 1.6v2.1c0 .6-.5 1-1 1H3.4c-.6 0-1-.4-1-1z" fill="#2a2340"/><circle cx="10.6" cy="13" r="2" fill="#2a2340" stroke="#fff" stroke-width="1"/><circle cx="28.6" cy="13" r="2" fill="#2a2340" stroke="#fff" stroke-width="1"/></svg>'
  };
  TV.VEH = VEH;

  function paxList(t) {
    var arr = [{ cid: 'me', name: TV.Store.data.meName || '你', gender: TV.Store.data.meGender || '', idNo: TV.Store.data.meId || '', me: true }];
    t.charIds.forEach(function (id) { var p = TV.paxInfo(id); arr.push({ cid: id, name: p.name, gender: p.gender, idNo: p.idNo }); });
    return arr;
  }
  TV.paxList = paxList;

  TV.on('ticket', function (sec, t) {
    var m = resolved(t);
    var pax = paxList(t);
    var missing = pax.filter(function (p) { return !p.name || !p.gender || !p.idNo; });
    sec.innerHTML = '<span class="eyebrow">TICKET · 按行程自动开票</span><h2 class="h2" style="font-size:15px" id="tkTitle">' + ({ air: '飞机 · 一人一张', train: '火车 · 一人一张', car: '自驾 · 一车一单' }[m]) + '</h2>';
    if (missing.length || !t.tickets || t.tickets.mode !== m) {
      sec.innerHTML += '<div class="strip"><span class="dot"></span>姓名 / 性别 / 证件读档案；档案没有的请补全，仅存在本机，用于生成票面。</div>' +
        '<div id="paxForms" style="margin:10px 0"></div>' +
        '<button class="btn" id="genTk" style="width:100%">' + (t.tickets ? '按当前方式重新拟票' : '生成行程票') + '</button>' +
        '<p class="sub">班次、座位、时刻与价格为 AI 按行程合理拟制，仅供行程纪念与规划，实际以购票为准。</p>';
      var pf = $('#paxForms', sec);
      pf.innerHTML = pax.map(function (p) {
        return '<div class="tv-form" data-cid="' + esc(p.cid) + '" data-me="' + (p.me ? '1' : '') + '">' +
          '<b>' + esc(p.name || '未命名') + '</b>' +
          '<div class="tv-frow"><input data-k="name" placeholder="姓名" value="' + esc(p.name) + '">' +
          '<select data-k="gender"><option value="">性别</option><option ' + (p.gender === '女' ? 'selected' : '') + '>女</option><option ' + (p.gender === '男' ? 'selected' : '') + '>男</option><option ' + (p.gender === '其他' ? 'selected' : '') + '>其他</option></select></div>' +
          '<input data-k="idNo" placeholder="证件号（可只填后四位，如 5106********0428）" value="' + esc(p.idNo) + '"></div>';
      }).join('');
      $('#genTk', sec).onclick = async function () {
        $$('.tv-form', pf).forEach(function (f) {
          var cid = f.dataset.cid, me = f.dataset.me === '1';
          var info = { name: $('[data-k=name]', f).value.trim(), gender: $('[data-k=gender]', f).value, idNo: $('[data-k=idNo]', f).value.trim() };
          if (me) { TV.Store.data.meName = info.name; TV.Store.data.meGender = info.gender; TV.Store.data.meId = info.idNo; TV.Store.save(); }
          else TV.savePax(cid, info);
        });
        var still = paxList(t).filter(function (p) { return !p.name || !p.gender || !p.idNo; });
        if (still.length) { TV.toast('还有 ' + still.length + ' 位的姓名/性别/证件没填'); return; }
        await TVJourney.makeTickets(t, m);
      };
      TV.setFooter({ text: '先补全出行信息', disabled: true });
      return;
    }
    renderTickets(sec, t);
  });

  var tkIdx = 0;
  function renderTickets(sec, t) {
    var tk = t.tickets, m = tk.mode;
    var total = m === 'car' ? 1 : tk.items.length;
    if (tkIdx >= total) tkIdx = 0;
    var it = m === 'car' ? tk.items[0] : tk.items[tkIdx];
    var r = tk.route || {};
    var grid = (it.grid || tk.grid || []);
    sec.innerHTML += '<div class="strip"><span class="dot"></span>' + esc(tk.badge || '已出票') + ' · <b>' + (m === 'car' ? '一车一单' : total + ' 人同行') + '</b></div>' +
      '<div id="tkBox" style="margin-top:10px"></div>' +
      (m === 'car' ? '' : '<div class="tknav"><button class="nav-b" id="tkPrev">← 上一张</button><span class="mono" id="tkI">' + pad2(tkIdx + 1) + ' / ' + pad2(total) + '</span><button class="nav-b" id="tkNext">下一张 →</button></div>') +
      '<div class="paxrow">' + paxList(t).map(function (p, i) {
        var col = p.me ? ['#cbbfe8', '#5c4c8c'] : hueFor(p.cid);
        var seat = m === 'car' ? (i === 0 ? '司机' : '乘客') : ((tk.items[i] && tk.items[i].seat) || '');
        return '<div class="paxc"><div class="nm"><i style="background:' + col[1] + '">' + esc((p.name || '?').slice(0, 1)) + '</i>' + esc(p.name) + '</div><div class="seat">' + esc(seat) + '</div></div>';
      }).join('') + '</div>' +
      '<div class="notice" id="tkNote"></div>' +
      '<p class="sub">票面上的姓名、证件、性别来自补全信息；班次座位为 AI 拟制。</p>';
    var box = $('#tkBox', sec);
    box.innerHTML = ticketCard(m, r, it, grid, tk);
    var note = $('#tkNote', sec);
    note.innerHTML = (tk.notes || []).map(function (x) {
      return '<div class="nr"><span>' + esc(x[0] || '') + '</span><b>' + esc(x[1] || '') + '</b><em>' + esc(x[2] || '') + '</em></div>';
    }).join('');
    if (m !== 'car') {
      $('#tkPrev', sec).onclick = function () { if (tkIdx > 0) { tkIdx--; renderTickets(sec, t); } };
      $('#tkNext', sec).onclick = function () { if (tkIdx < total - 1) { tkIdx++; renderTickets(sec, t); } };
    }
    TV.setFooter({ text: '票好了，去看住哪', onClick: function () { TV.go(5); } });
  }
  function ticketCard(m, r, it, grid, tk) {
    var badge = tk.badge || ({ air: 'BOARDING PASS / 电子登机牌', train: 'RAILWAY / 电子客票', car: 'ROAD TRIP / 自驾单' }[m]);
    var cls = tk.cls || ({ air: '经济舱', train: '二等座', car: '一车' }[m]);
    return '<div class="tk" data-t="' + m + '"><div class="tk-strip"></div><div class="tk-body">' +
      '<div class="tk-top"><span class="tk-air">' + esc(badge) + '</span><span class="tk-cls">' + esc(cls) + '</span></div>' +
      '<div class="tk-route"><div class="tk-ap' + (m === 'car' ? ' cn' : '') + '"><b>' + esc(r.from || '') + '</b><span>' + esc(r.fromStation || '') + '</span><em>' + esc(r.depart || '') + '</em></div>' +
      '<div class="tk-mid"><i></i>' + VEH[m] + '<span>' + esc(r.duration || '') + '</span><i></i></div>' +
      '<div class="tk-ap r' + (m === 'car' ? ' cn' : '') + '"><b>' + esc(r.to || '') + '</b><span>' + esc(r.toStation || '') + '</span><em>' + esc(r.arrive || '') + '</em></div></div>' +
      '<div class="tk-grid">' + grid.map(function (x) { return '<div class="g"><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="tk-stub"><div class="pax"><span>' + (m === 'car' ? 'DRIVER / ORDER' : 'PASSENGER') + '</span><b>' + esc(it.name || '') + '</b><em>' + esc(maskId(it.idNo)) + ' · ' + esc(it.gender || '') + (it.seat ? ' · ' + esc(it.seat) : '') + '</em></div><div class="bars"></div></div>' +
      (tk.eta ? '<div class="eta">' + tk.eta + '</div>' : '') + '</div></div>';
  }
  function maskId(s) {
    s = String(s || '');
    if (s.indexOf('*') >= 0) return s;
    if (s.length <= 6) return s;
    return s.slice(0, 4) + ' ******** ' + s.slice(-4);
  }

  /* ============ 5 住宿 ============ */
  TV.on('stay', function (sec, t) {
    var hotels = (t.hotel && t.hotel.list) || (t.plan && t.plan.hotels) || [];
    sec.innerHTML = '<span class="eyebrow">STAY · 同批生成</span><h2 class="h2" style="font-size:15px">住哪</h2>' +
      '<div class="strip"><span class="dot"></span>预算 ¥' + money(t.budget) + ' · <b>点开看房型</b></div><div id="stayList" style="margin-top:10px"></div>' +
      '<div id="staySum" class="receipt" style="display:' + (t.hotel && t.hotel.picked ? 'block' : 'none') + ';margin-top:2px">' +
      '<span class="rk">BOOKED / 已选</span><div style="display:flex;align-items:baseline;justify-content:space-between;margin-top:5px;gap:10px">' +
      '<b id="stayName" style="font-size:11.5px;font-weight:800">' + (t.hotel && t.hotel.picked ? esc(t.hotel.picked.name) : '') + '</b>' +
      '<b id="stayPrice" style="font-family:var(--num);font-size:14px;font-weight:800;color:var(--mint-d);white-space:nowrap">' + (t.hotel && t.hotel.picked ? '¥' + money(t.hotel.picked.total) + ' / ' + t.days + ' 晚' : '') + '</b></div></div>';
    var list = $('#stayList', sec);
    if (!hotels.length) { list.innerHTML = '<p class="sub">这趟没有生成酒店候选（可能是当日往返或 AI 未返回）。可直接进入采购。</p>'; }
    list.innerHTML += hotels.map(function (h, i) {
      var k = h.kind || h.sceneKey || ['sea', 'oldtown', 'flat', 'station'][i % 4];
      return '<div class="hotel' + (t.hotel && t.hotel.hi === i ? ' on picked' : '') + '" data-i="' + i + '">' +
        '<button class="ht-head" type="button"><div class="ht-thumb"><div class="sc" data-sc="' + esc(k) + '"></div></div>' +
        '<div class="ht-info"><b>' + esc(h.name) + '</b><div class="ht-sub"><b>' + esc(h.rate || '—') + ' 分</b> · ' + esc(h.dist || '') + ' · ' + (h.rooms || []).length + ' 个房型</div>' +
        '<div class="ht-price">¥' + money((h.rooms && h.rooms[0] && h.rooms[0].p) || h.price || 0) + ' 起<i>/晚</i></div></div>' +
        '<svg class="ht-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></button>' +
        '<div class="ht-body"><div class="ht-in">' +
        hblock('位置', h.pos) +
        '<div class="sec"><span>房型</span><div class="rooms">' + (h.rooms || []).map(function (r, j) {
          var sel = t.hotel && t.hotel.hi === i && t.hotel.ri === j;
          return '<button class="room" data-h="' + i + '" data-r="' + j + '" aria-pressed="' + sel + '"><div class="rl"><b>' + esc(r.t) + '</b><small>' + esc(r.s) + '</small></div><div class="rp">¥' + money(r.p) + '<i>/晚</i></div></button>';
        }).join('') + '</div></div>' +
        hblock('设施', null, h.fac) + hblock('住客说', h.rev) + hblock('政策', h.pol) +
        '</div></div></div>';
    }).join('');
    paint(sec);
    $$('.ht-head', sec).forEach(function (hd) {
      hd.onclick = function () {
        var box = hd.parentNode, open = box.classList.contains('on');
        $$('.hotel', sec).forEach(function (x) { x.classList.remove('on'); });
        if (!open) box.classList.add('on');
      };
    });
    $$('.room', sec).forEach(function (r) {
      r.onclick = function () {
        var hi = +r.dataset.h, ri = +r.dataset.r, h = hotels[hi], room = h.rooms[ri];
        t.hotel = { hi: hi, ri: ri, name: h.name.split(' · ')[0] + ' / ' + room.t, price: room.p, total: room.p * t.days, nights: t.days, room: room, hotel: h };
        TV.Store.upsert(t); TV.render('stay');
      };
    });
    TV.setFooter({
      text: t.hotel && t.hotel.picked === false ? '先选一个房型' : (t.hotel ? '订好了，去采购' : (hotels.length ? '先选一家/也可跳过' : '去采购')),
      disabled: false,
      onClick: function () { TV.go(6); }
    });
  });
  function hblock(label, text, tags) {
    if (tags) return '<div class="sec"><span>' + label + '</span><div class="tags">' + tags.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div></div>';
    if (!text) return '';
    return '<div class="sec"><span>' + label + '</span><p>' + esc(text) + '</p></div>';
  }

  /* ============ 6 采购二选一 + B 清单 ============ */
  TV.on('shop', function (sec, t) {
    var packs = (t.plan && t.plan.packs) || [];
    sec.innerHTML = '<span class="eyebrow">SUPPLY · 两选一</span><h2 class="h2" style="font-size:15px">东西怎么买</h2>' +
      '<div class="pick2">' +
      '<button class="pb" data-mode="story" aria-pressed="' + (t.shop.mode === 'story') + '"><span class="ab">A</span><div><span class="pk">走一段正文</span><b>拉着他们一起去买</b><p>在店里挑东西、拌嘴。结账后自动总结进物品栏，角色也会记住这段。</p><span class="n">多 1 次对话调用</span></div></button>' +
      '<button class="pb" data-mode="quick" aria-pressed="' + (t.shop.mode === 'quick') + '"><span class="ab">B</span><div><span class="pk">直接用清单</span><b>勾选方案里推荐的</b><p>行程生成时已一起给出要带什么，勾一下就行，不额外调用。</p><span class="n">0 次额外调用</span></div></button></div>' +
      '<div id="quickList" style="margin-top:14px"></div>';
    var ql = $('#quickList', sec);
    function drawQuick() {
      if (t.shop.mode !== 'quick') { ql.innerHTML = ''; return; }
      var chosen = t.shop.quickChosen || {};
      ql.innerHTML = '<div class="grp"><b>推荐携带 · 勾选要的</b><span>PACK</span></div><div class="g4">' +
        packs.map(function (x, i) {
          var n = typeof x === 'string' ? x : x.n, must = typeof x === 'object' && x.must;
          var on = chosen[i] !== false;
          return '<button class="sq' + (must ? ' key' : '') + '" data-i="' + i + '" data-st="' + (on ? 'done' : '') + '"><span>' + esc(n) + '</span></button>';
        }).join('') + '</div>' +
        '<button class="btn" id="quickOk" style="width:100%;margin-top:12px">用勾选项，去准备</button>';
      $$('.sq', ql).forEach(function (b) {
        b.onclick = function () {
          var i = b.dataset.i;
          t.shop.quickChosen = t.shop.quickChosen || {};
          var nowDone = b.dataset.st !== 'done';
          t.shop.quickChosen[i] = nowDone;
          if (nowDone) b.dataset.st = 'done'; else b.dataset.st = '';
          TV.Store.upsert(t);
        };
      });
      $('#quickOk', ql).onclick = function () {
        var items = packs.filter(function (x, i) { return (t.shop.quickChosen || {})[i] !== false; }).map(function (x) { return { name: typeof x === 'string' ? x : x.n, qty: 1, price: 0 }; });
        t.shop.items = items; t.shop.done = true; t.shop.mode = 'quick';
        t.shop.summary = '按推荐清单勾选了 ' + items.length + ' 项。';
        TV.Store.upsert(t); TV.go(8);
      };
    }
    drawQuick();
    $$('.pb', sec).forEach(function (b) {
      b.onclick = function () {
        t.shop.mode = b.dataset.mode; TV.Store.upsert(t);
        $$('.pb', sec).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        drawQuick();
        TV.setFooter(footerFor());
      };
    });
    function footerFor() {
      if (t.shop.mode === 'story') return { text: '进店里走一段', onClick: function () { TV.go(7); } };
      if (t.shop.mode === 'quick') return { text: '在下方勾选后继续', disabled: true };
      return { text: '先选一条路', disabled: true };
    }
    TV.setFooter(footerFor());
  });

  /* ============ 7 采购正文 ============ */
  TV.on('shopstory', function (sec, t) {
    sec.innerHTML = '<div class="loc"><span class="l">SUPPLY · 采购中</span><span class="t"><button class="setbtn" id="shopSet">正文设置</button></span></div>' +
      '<div class="sb" id="shopBody"></div>' +
      (t.shop.done ? '<div class="receipt" id="shopReceipt"></div>' :
        '<div class="tap" id="shopTap"><i></i><span>点一下，继续</span></div>' +
        '<div class="typed"><input id="shopIn" placeholder="说点什么，或直接写要买什么…" autocomplete="off"><button id="shopGo">说</button></div>' +
        '<button class="btn" id="shopSettle" style="width:100%;margin-top:12px;background:none;color:var(--ink);box-shadow:inset 0 0 0 1.5px rgba(133,112,173,.3)">结账，自动总结进物品栏</button>');
    var body = $('#shopBody', sec);
    function draw() {
      body.innerHTML = (t.shop.lines || []).map(function (l) {
        if (l.w === 'me') return '<p class="me">' + esc(l.text) + '</p>';
        return '<p><b style="color:var(--mint-d)">' + esc(l.name || '') + '：</b>' + esc(l.text) + '</p>';
      }).join('');
      body.scrollTop = body.scrollHeight;
      var rc = $('#shopReceipt', sec);
      if (rc) rc.innerHTML = receiptHTML(t);
    }
    draw();
    $('#shopSet', sec).onclick = function () { TV.openDrawer(); };
    if (t.shop.done) { TV.setFooter({ text: '去准备出发', onClick: function () { TV.go(8); } }); return; }
    $('#shopTap', sec).onclick = async function () { await TVJourney.shopContinue(t, null, draw); };
    async function send() {
      var inp = $('#shopIn', sec), v = inp.value.trim(); if (!v) return;
      inp.value = ''; await TVJourney.shopContinue(t, v, draw);
    }
    $('#shopGo', sec).onclick = send;
    $('#shopIn', sec).addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
    $('#shopSettle', sec).onclick = async function () { await TVJourney.shopSettle(t, draw); };
    TV.setFooter({ text: '结账后才能走', disabled: true });
  });
  function receiptHTML(t) {
    var s = t.shop;
    return '<span class="rk">RECEIPT / 已入物品栏</span><h4>这一趟买了</h4>' +
      (s.items || []).map(function (it) { return '<div class="li"><span>' + esc(it.name) + (it.qty > 1 ? ' ×' + it.qty : '') + '</span><b>' + (it.price ? '¥' + money(it.price) : '—') + '</b></div>'; }).join('') +
      (s.total ? '<div class="tt"><span>合计</span><b>¥' + money(s.total) + '</b></div>' : '') +
      (s.summary ? '<p class="sub" style="margin-top:8px">' + esc(s.summary) + '</p>' : '');
  }

  /* ============ 8 准备清单 ============ */
  var DEFAULT_PACK = [
    { g: '证与钱', key: true, items: ['身份证', '手机/支付', '现金', '旅行险'] },
    { g: '走与住', key: true, items: ['交通票', '住宿订单', '返程票', '景点预约'] },
    { g: '生活', key: false, items: ['充电宝', '洗漱包', '换洗衣物', '常用药'] },
    { g: '家里与路上', key: false, items: ['关燃气', '快递代收', '请假/安排', '离线地图'] }
  ];
  TV.on('pack', function (sec, t) {
    if (!t.packInit) {
      t.pack = DEFAULT_PACK.map(function (grp) {
        return { g: grp.g, key: grp.key, items: grp.items.map(function (n) { return { n: n, st: '' }; }) };
      });
      // 已确定的票/房/采购自动勾
      markPack(t, '交通票', !!t.tickets); markPack(t, '住宿', !!t.hotel); markPack(t, '返程票', false);
      var shopItems = (t.shop.items || []).map(function (it) {
        return { n: it.name + (it.qty > 1 ? ' ×' + it.qty : ''), st: 'done' };
      });
      if (shopItems.length) t.pack.push({ g: '采购物品', key: false, items: shopItems });
      t.packInit = true; TV.Store.upsert(t);
    }
    sec.innerHTML = '<span class="eyebrow">BOARDING CHECK</span><h2 class="h2" style="font-size:15px">还差 <span id="leftN" style="color:var(--peach-d)">0</span> 项</h2>' +
      '<p class="sub">点格子切换：未备 → 已备 → 不用带。带红点的是关键组，没齐走不了。</p><div class="mini" id="miniBars"></div><div id="packGroups"></div>' +
      '<button class="new-trip" id="addPack" style="margin-top:10px">＋ 加一项</button>' +
      '<div class="strip" style="margin-top:13px"><span class="dot"></span>关键组齐了才能出发 · <b id="packStat"></b></div>' +
      '<div class="depart-note" id="departNote"></div>';
    var wrap = $('#packGroups', sec);
    function draw() {
      wrap.innerHTML = t.pack.map(function (grp, gi) {
        return '<div class="grp"><b>' + esc(grp.g) + '</b><span>' + (grp.key ? 'KEY' : 'BAG') + '</span></div><div class="g4">' +
          grp.items.map(function (it, ii) {
            return '<button class="sq' + (grp.key ? ' key' : '') + '" data-g="' + gi + '" data-i="' + ii + '" data-st="' + (it.st || '') + '"><span>' + esc(it.n) + '</span></button>';
          }).join('') + '</div>';
      }).join('');
      $$('.sq', wrap).forEach(function (b) {
        b.onclick = function () {
          var it = t.pack[+b.dataset.g].items[+b.dataset.i];
          it.st = it.st === '' ? 'done' : (it.st === 'done' ? 'na' : '');
          TV.Store.upsert(t); draw(); recalc();
        };
      });
      recalc();
    }
    function recalc() {
      var all = [];
      t.pack.forEach(function (g) { g.items.forEach(function (it) { if (g.key) all.push(it); }); });
      var left = all.filter(function (it) { return it.st === ''; }).length;
      var total = t.pack.reduce(function (n, g) { return n + g.items.length; }, 0);
      var done = t.pack.reduce(function (n, g) { return n + g.items.filter(function (it) { return it.st !== ''; }).length; }, 0);
      $('#leftN', sec).textContent = left;
      $('#packStat', sec).textContent = '已处理 ' + done + ' / ' + total;
      var mb = $('#miniBars', sec);
      var bars = [];
      t.pack.forEach(function (g) { g.items.forEach(function (it) { bars.push(it.st !== ''); }); });
      mb.innerHTML = bars.map(function (on) { return '<i class="' + (on ? 'on' : '') + '"></i>'; }).join('');
      TV.setFooter({ text: left > 0 ? ('关键组还差 ' + left + ' 项') : '出发', disabled: left > 0, onClick: function () { TVJourney.depart(t); } });
    }
    $('#addPack', sec).onclick = function () {
      var n = prompt('加一项要带/要做的：'); if (!n) return;
      t.pack.push({ g: '自定义', key: false, items: [{ n: n, st: '' }] }); TV.Store.upsert(t); draw();
    };
    var r = (t.tickets && t.tickets.route) || {};
    $('#departNote', sec).innerHTML =
      '<div><b>' + md(t.startDate) + ' ' + esc(r.depart || '') + '</b><span>' + esc(r.fromStation || r.from || '') + ' 出发 · ' + esc(r.arrive || '') + ' 到' + esc(r.to || '') + '</span></div>' +
      (t.hotel ? '<div><b>首晚住宿</b><span>' + esc(t.hotel.name) + '</span></div>' : '') +
      '<div><b>' + (t.charIds.length + 1) + ' 人同行</b><span>出站口集合，别走散</span></div>';
    draw();
  });
  function markPack(t, name, val) {
    t.pack.forEach(function (g) { g.items.forEach(function (it) { if (it.n.indexOf(name) >= 0 && val) it.st = 'done'; }); });
  }

  TV.Setup = window.TVSetup = { paxList: paxList, maskId: maskId, receiptHTML: receiptHTML, paint: paint, resolved: resolved };
})();
