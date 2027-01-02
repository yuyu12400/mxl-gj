/* 旅行 App —— 总结手账（全板块）+ 归档记忆 */
(function () {
  'use strict';
  var TV = window.TV, $ = TV.$, $$ = TV.$$, esc = TV.esc, md = TV.md, money = TV.money, pad2 = TV.pad2;
  var J = window.TVJournal = {};

  /* 追加手账板块样式（沿用雾青马卡龙，不使用米/奶底） */
  var css = '' +
  '.tv-jwrap{display:flex;flex-direction:column;gap:14px;margin-top:6px}' +
  '.tv-jcard{background:#fff;border-radius:18px;padding:15px 15px 14px;box-shadow:0 8px 24px rgba(80,120,130,.08);border:1px solid rgba(150,190,200,.18)}' +
  '.tv-jcard h4{margin:0 0 4px;font-size:14px;font-weight:800;color:var(--ink,#22343a);display:flex;align-items:center;gap:7px}' +
  '.tv-jcard .kicker{font-family:var(--mono,monospace);font-size:8px;letter-spacing:.22em;color:var(--ink3,#8aa);font-weight:700}' +
  '.tv-jcard p{font-size:12px;line-height:1.85;color:var(--ink2,#435);margin:7px 0 0;white-space:pre-line}' +
  '.tv-wall{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:10px}' +
  '.tv-wall .w{aspect-ratio:1/1;border-radius:12px;overflow:hidden;background:#e8f1f4;position:relative}' +
  '.tv-wall img{width:100%;height:100%;object-fit:cover;display:block}' +
  '.tv-wall .sc{position:absolute;inset:0}.tv-wall svg{width:100%;height:100%}' +
  '.tv-tl{margin-top:9px;display:flex;flex-direction:column;gap:9px}' +
  '.tv-tl .ti{display:flex;gap:10px;align-items:flex-start}' +
  '.tv-tl .dot{width:9px;height:9px;border-radius:50%;background:var(--mint,#7fc8bd);margin-top:5px;flex:none;box-shadow:0 0 0 3px rgba(127,200,189,.18)}' +
  '.tv-tl b{font-size:12px}.tv-tl span{display:block;font-size:11px;color:var(--ink3,#789);line-height:1.7;margin-top:2px}' +
  '.tv-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}' +
  '.tv-chips i{font-style:normal;font-size:11px;padding:5px 10px;border-radius:999px;background:#eef6f6;color:#3f7d78;border:1px solid rgba(120,190,180,.25)}' +
  '.tv-food{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed rgba(140,170,180,.3);font-size:12px}' +
  '.tv-food:last-child{border-bottom:0}.tv-food em{font-style:normal;color:var(--ink3,#8aa);font-size:11px;text-align:right}' +
  '.tv-cost{margin-top:9px}.tv-cost .crow{display:flex;justify-content:space-between;font-size:11.5px;padding:6px 0;border-bottom:1px dashed rgba(140,170,180,.25)}' +
  '.tv-cost .crow b{font-weight:700}.tv-cost .cat{color:var(--ink3,#789);width:52px;flex:none}' +
  '.tv-cost .sum{display:flex;justify-content:space-between;margin-top:9px;font-size:13px;font-weight:800}' +
  '.tv-bar{height:8px;border-radius:99px;background:#e8f1f4;overflow:hidden;margin-top:8px}' +
  '.tv-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--mint,#7fc8bd),var(--sky,#9fc6e8))}' +
  '.tv-sticky{background:linear-gradient(160deg,#fdf6e9,#f6ecd9);border-radius:14px;padding:11px 12px;margin-top:9px;transform:rotate(-.4deg);box-shadow:0 4px 12px rgba(150,130,90,.12)}' +
  '.tv-sticky:nth-child(even){transform:rotate(.5deg);background:linear-gradient(160deg,#eef6fb,#e4eef6)}' +
  '.tv-sticky b{font-size:11.5px}.tv-sticky p{margin:4px 0 0;font-size:12px}' +
  '.tv-quote{border-left:3px solid var(--peach,#f0b7a4);padding:4px 0 4px 11px;margin-top:10px}' +
  '.tv-quote p{margin:0;font-size:12.5px;line-height:1.8}.tv-quote em{display:block;font-style:normal;font-size:10.5px;color:var(--ink3,#8aa);margin-top:4px}' +
  '.tv-badges{display:flex;flex-wrap:wrap;gap:9px;margin-top:10px}' +
  '.tv-badge{width:74px;text-align:center;font-size:10.5px;color:var(--ink2,#435)}' +
  '.tv-badge .bi{width:46px;height:46px;border-radius:15px;margin:0 auto 6px;display:flex;align-items:center;justify-content:center;font-size:20px;' +
  'background:linear-gradient(145deg,#e7f3f4,#dcebf2);box-shadow:inset 0 0 0 1px rgba(140,190,200,.25)}' +
  '.tv-badge.off .bi{filter:grayscale(1);opacity:.4}.tv-badge.off{opacity:.55}' +
  '.tv-rp{display:flex;align-items:center;gap:14px;margin-top:10px}' +
  '.tv-ring{width:74px;height:74px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-family:var(--num);font-weight:800;font-size:20px;color:#3f7d78;' +
  'background:conic-gradient(var(--mint,#7fc8bd) var(--p,80%),#e6f0f2 0)}' +
  '.tv-ring span{width:58px;height:58px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center}' +
  '.tv-foot{position:relative;height:120px;border-radius:14px;overflow:hidden;margin-top:10px;background:#e6f0f4}' +
  '.tv-foot .sc{position:absolute;inset:0}.tv-foot svg{width:100%;height:100%}' +
  '.tv-foot .pts{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:space-around;padding:0 14px 12px;font-size:10px;color:#2c4a52;font-weight:700}' +
  '.tv-add{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}' +
  '.tv-add input,.tv-add select{font-size:11.5px;padding:8px 10px;border-radius:10px;border:1px solid rgba(140,170,180,.35);background:#f7fbfc;color:var(--ink);outline:none}' +
  '.tv-add input{flex:1;min-width:90px}.tv-add button{border:0;border-radius:10px;background:#3f7d78;color:#fff;font-size:11.5px;padding:8px 13px;font-weight:700}' +
  '.tv-mem{display:flex;gap:8px;align-items:flex-start;font-size:11.5px;line-height:1.7;color:var(--ink2);background:#f1f7f5;border-radius:12px;padding:10px 11px;margin-top:9px}' +
  '.tv-spotpage{background:#fff;border-radius:18px;padding:16px;box-shadow:0 8px 24px rgba(80,120,130,.08);border:1px solid rgba(150,190,200,.18);position:relative;overflow:hidden}' +
  '.tv-spotpage .hero{height:150px;border-radius:13px;overflow:hidden;margin:10px 0;position:relative;background:#e8f1f4}' +
  '.tv-spotpage .hero img{width:100%;height:100%;object-fit:cover}.tv-spotpage .hero .sc{position:absolute;inset:0}' +
  '.tv-spotpage h4{font-size:16px;margin:2px 0}.tv-sign{margin-top:11px;border-top:1px dashed rgba(140,170,180,.3);padding-top:9px}' +
  '.tv-sign b{font-size:11.5px;color:var(--mint-d,#3f7d78)}.tv-sign p{font-size:12px;margin:4px 0 0}' +
  '.tv-loading{text-align:center;padding:50px 20px;color:var(--ink3);font-size:12px;line-height:2}' +
  '.tv-loading .spin{width:34px;height:34px;border-radius:50%;border:3px solid #dcebef;border-top-color:var(--mint,#7fc8bd);animation:tvrot 1s linear infinite;margin:0 auto 14px}' +
  '@keyframes tvrot{to{transform:rotate(360deg)}}' +
  '.tv-h3{font-size:13px;margin:15px 2px 8px;font-weight:800;color:var(--ink,#22343a)}' +
  '.tv-form{background:#fff;border:1px solid rgba(150,190,200,.28);border-radius:14px;padding:11px 12px;margin-bottom:9px;box-shadow:0 4px 14px rgba(80,120,130,.06)}' +
  '.tv-form>b{font-size:12px;color:var(--ink,#22343a)}' +
  '.tv-form input,.tv-form select{width:100%;box-sizing:border-box;margin-top:7px;font-size:12px;padding:9px 10px;border-radius:10px;border:1px solid rgba(140,170,180,.35);background:#f7fbfc;color:var(--ink,#22343a);outline:none}' +
  '.tv-frow{display:flex;gap:8px}.tv-frow input,.tv-frow select{flex:1}' +
  '.tv-ask{background:linear-gradient(160deg,#eef7f4,#e7f1f6);border:1px solid rgba(120,190,180,.32);border-radius:14px;padding:12px 13px;margin:10px 0}' +
  '.tv-ask b{font-size:12.5px;color:#2c4a52}.tv-ask span{font-size:11px;color:#5a7a78;line-height:1.6;display:block;margin:4px 0 9px}' +
  '.tv-ask>div{display:flex;gap:8px}.tv-ask button{flex:1;border:0;border-radius:10px;padding:9px;font-size:12px;font-weight:700;cursor:pointer}' +
  '#spotYes{background:#3f7d78;color:#fff}#spotNo{background:#fff;color:#5a7a78;box-shadow:inset 0 0 0 1.5px rgba(110,150,155,.35)}' +
  '.pic img{width:100%;display:block;max-height:236px;object-fit:cover}' +
  '#charPick .face{cursor:pointer;-webkit-tap-highlight-color:transparent}' +
  'input[type=date]{color:var(--ink,#22343a)}' +
  '.tv-loading .btn{margin:6px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function imgsOf(t) { return (t.imgs || []).filter(function (i) { return i && (i.src || i.desc); }); }
  function knownCosts(t) {
    var rows = [];
    var paxN = (t.charIds || []).length + 1;
    if (t.tickets) {
      var price = parsePrice(t.tickets.grid, ['票价', '过路费', '油费']);
      if (t.tickets.mode === 'car') {
        (t.tickets.grid || []).forEach(function (g) { if (/费|油/.test(g[0])) rows.push({ cat: '交通', item: g[0], amount: parseNum(g[1]) }); });
      } else if (price) rows.push({ cat: '交通', item: t.tickets.cls || '车票/' + paxN + '人', amount: price * paxN });
    }
    if (t.hotel && t.hotel.total) rows.push({ cat: '住宿', item: t.hotel.name, amount: t.hotel.total });
    if (t.shop && t.shop.total) rows.push({ cat: '采购', item: '物资采购', amount: t.shop.total });
    (t.extras && t.extras.costs || []).forEach(function (c) { rows.push(c); });
    return rows.filter(function (r) { return r.amount > 0; });
  }
  function parsePrice(grid, keys) {
    for (var i = 0; i < (grid || []).length; i++) { if (keys.indexOf(grid[i][0]) >= 0) return parseNum(grid[i][1]); }
    return 0;
  }
  function parseNum(s) { var m = String(s || '').replace(/[,，]/g, '').match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : 0; }

  /* ---------- AI 总结 ---------- */
  J.build = async function (t, force) {
    if (t.journal && !force) { TV.render('note'); return; }
    TV.go(10);
    var sec = $('#stage .st') || $('#stage');
    if (sec) sec.innerHTML = '<div class="tv-loading"><div class="spin"></div>正在整理这趟旅行的手账…<br>金句、美食、账本、人格报告都从正文里来</div>';
    TV.setFooter({ hidden: true });
    try {
      var sys = '你是旅行手账编辑。依据真实旅程数据与正文，生成丰富但不编造关键事实的总结。严格输出 JSON：\n' +
        '{"title":"手账标题","intro":"80-140字总述",' +
        '"foods":[{"n":"食物/店","note":"一句感受"}],' +
        '"costs":[{"cat":"餐饮|交通|住宿|采购|门票|其他","item":"项目","amount":0}],' +
        '"quotes":[{"name":"说话人","text":"值得留下的一句"}],' +
        '"sticky":[{"cid":"角色id","name":"名字","text":"该角色给用户的便利贴，30-50字"}],' +
        '"personality":"旅行人格报告，60-100字，具体不玄学",' +
        '"rapport":{"score":88,"why":"默契依据，40字"},' +
        '"nextWish":["下次想去的地方/想做的事"]}\n' +
        'costs 要与给出的已知花费衔接，可补充餐饮门票等合理估算并在 item 标注“估算”；quotes 必须来自正文或议事，不要凭空造。';
      var user = JSON.stringify({
        目的地: t.dest, 日期: t.startDate, 天数: t.days, 预算: t.budget,
        行程: t.plan && t.plan.days, 议事: TV && histSafe(t, 'talk'),
        正文: histSafe(t, 'road.lines', 60),
        已知花费: knownCosts(t), 采购: t.shop && t.shop.items,
        景点: (t.spots || []).map(function (s) { return s.name; }),
        角色: (t.charIds || []).map(function (id) { var p = TV.paxInfo(id); return { cid: id, name: p.name }; })
      });
      var j = await TV.AI.json(sys, user, { maxTokens: 3200 });
      t.journal = j;
      t.status = 'journaled';
      TV.Store.upsert(t);
      TV.render('note');
    } catch (e) {
      TV.busy(false);
      if (sec) sec.innerHTML = '<div class="tv-loading">手账生成失败：' + esc((e && e.message) || e) + '<br><br><button class="btn" id="retryJ">重试</button> <button class="btn" id="skipJ" style="margin-top:8px;background:none;box-shadow:inset 0 0 0 1.5px rgba(110,150,155,.3)">先用已有数据生成简版</button></div>';
      var rb = $('#retryJ'); if (rb) rb.onclick = function () { J.build(t, true); };
      var sb = $('#skipJ'); if (sb) sb.onclick = function () { t.journal = { title: t.dest + '之行', intro: '（AI 总结未成功，这是由行程数据生成的简版手账）', costs: knownCosts(t) }; TV.Store.upsert(t); TV.render('note'); };
    } finally { TV.busy(false); }
  };
  function histSafe(t, key, n) {
    return (t[key] || []).slice(-(n || 30)).map(function (l) { return (l.name || (l.w === 'me' ? '你' : '')) + '：' + l.text; }).join('\n');
  }

  /* ---------- 手账视图 ---------- */
  TV.on('note', function (sec, t) {
    if (!t.journal) {
      sec.innerHTML = '<span class="eyebrow">NOTE · 存进档案</span><h2 class="h2" style="font-size:15px">这一趟留下的</h2>' +
        '<div class="tv-loading">还没有总结手账。<br><button class="btn" id="genJ" style="margin-top:14px">生成总结手账</button></div>';
      $('#genJ', sec).onclick = function () { J.build(t, true); };
      TV.setFooter({ hidden: true });
      return;
    }
    var j = t.journal;
    var imgs = imgsOf(t);
    var costs = (j.costs && j.costs.length ? j.costs : knownCosts(t));
    var total = costs.reduce(function (s, c) { return s + (+c.amount || 0); }, 0);
    var byCat = {};
    costs.forEach(function (c) { byCat[c.cat] = (byCat[c.cat] || 0) + (+c.amount || 0); });
    var spots = t.spots || [];
    var packAll = (t.pack || []).reduce(function (n, g) { return n + g.items.length; }, 0);
    var packDone = (t.pack || []).reduce(function (n, g) { return n + g.items.filter(function (i) { return i.st !== ''; }).length; }, 0);
    var badges = [
      { on: spots.length >= 1, i: '📍', n: '打卡 ' + spots.length + ' 站' },
      { on: imgs.length >= 3, i: '📷', n: imgs.length + ' 张影像' },
      { on: (j.foods || []).length >= 3, i: '🍜', n: '美食探索' },
      { on: (t.charIds.length + 1) >= 3, i: '👥', n: '结伴同行' },
      { on: t.shop && t.shop.done, i: '🛍️', n: '采购达成' },
      { on: packDone === packAll && packAll > 0, i: '✅', n: '行李清零' },
      { on: t.road.round >= 5, i: '📖', n: '故事 ' + t.road.round + ' 轮' },
      { on: total > 0 && total <= t.budget, i: '💰', n: '预算守卫' }
    ];
    sec.innerHTML =
      '<span class="eyebrow">TRIP JOURNAL · NO.' + esc(t.no) + '</span>' +
      '<h2 class="h2" style="font-size:21px">' + esc(j.title || (t.dest + '之行')) + '</h2>' +
      '<p class="sub">' + md(t.startDate) + ' · ' + t.days + ' 天 · ' + esc(t.dest) + ' · 插图全部来自这趟旅程，不额外生成</p>' +
      '<div class="tv-jwrap">' +

      card('序章', 'OVERTURE', '<p>' + esc(j.intro || '') + '</p>') +

      (imgs.length ? card('照片墙', 'MEMORIES · ' + imgs.length,
        '<div class="tv-wall">' + imgs.slice(0, 18).map(function (im) {
          return '<div class="w">' + (im.src ? '<img src="' + esc(im.src) + '" loading="lazy">' : '<div class="sc" data-sc="window"></div>') + '</div>';
        }).join('') + '</div>') : '') +

      card('行程时间轴', 'ITINERARY', '<div class="tv-tl">' + ((t.plan && t.plan.days) || []).map(function (d, i) {
        return '<div class="ti"><span class="dot"></span><div><b>D' + (i + 1) + ' · ' + esc(d.t || '') + '</b><span>' + esc(d.p || '') + '</span></div></div>';
      }).join('') + '</div>') +

      ticketStayCard(t) +

      ((j.foods || []).length || t.extras && t.extras.foods ? card('美食打卡', 'FOOD LOG',
        '<div id="foodList">' + (j.foods || []).map(function (f) {
          return '<div class="tv-food"><span>' + esc(f.n || f.name || '') + '</span><em>' + esc(f.note || '') + '</em></div>';
        }).join('') + ((t.extras && t.extras.foods || []).map(function (f) {
          return '<div class="tv-food"><span>' + esc(f.n) + '</span><em>' + esc(f.note || '') + '</div>';
        }).join('')) + '</div>' +
        '<div class="tv-add"><input id="foodN" placeholder="食物/店"><input id="foodNote" placeholder="一句感受"><button id="addFood">添加</button></div>') : '') +

      costCard(t, costs, byCat, total) +

      ((j.sticky || []).length ? card('他们的便利贴', 'FROM THEM',
        (j.sticky || []).map(function (s) {
          var nm = s.name || (s.cid ? TV.paxInfo(s.cid).name : '角色');
          return '<div class="tv-sticky"><b>' + esc(nm) + '</b><p>' + esc(s.text) + '</p></div>';
        }).join('')) : '') +

      ((j.quotes || []).length ? card('对话高光', 'QUOTES',
        (j.quotes || []).map(function (q) {
          return '<div class="tv-quote"><p>“' + esc(q.text || '') + '”</p><em>—— ' + esc(q.name || '') + '</em></div>';
        }).join('')) : '') +

      card('足迹地图', 'FOOTPRINTS',
        '<div class="tv-foot"><div class="sc" data-sc="road"></div><div class="pts">' +
        footprintPts(t) + '</div></div>' +
        '<div class="tv-chips">' + ((j.nextWish && j.footprint) || footprintNames(t)).map(function (n) { return '<i>' + esc(n) + '</i>'; }).join('') + '</div>') +

      card('成就徽章', 'BADGES', '<div class="tv-badges">' + badges.map(function (b) {
        return '<div class="tv-badge' + (b.on ? '' : ' off') + '"><div class="bi">' + b.i + '</div>' + esc(b.n) + '</div>';
      }).join('') + '</div>') +

      (j.personality ? card('旅行人格报告', 'PERSONALITY', '<p>' + esc(j.personality) + '</p>') : '') +

      (j.rapport ? card('同行默契值', 'RAPPORT',
        '<div class="tv-rp"><div class="tv-ring" style="--p:' + (+j.rapport.score || 80) + '%"><span>' + (+j.rapport.score || 80) + '</span></div><p style="margin:0;flex:1">' + esc(j.rapport.why || '') + '</p></div>') : '') +

      card('行李清单回执', 'PACKING',
        '<p>已处理 ' + packDone + ' / ' + packAll + ' 项' + (packDone === packAll ? '，一个没落。' : '，有几项选择了不带或未处理。') + '</p>' +
        '<div class="tv-bar"><i style="width:' + (packAll ? Math.round(packDone / packAll * 100) : 0) + '%"></i></div>') +

      (t.shop && t.shop.done ? card('采购回执', 'RECEIPT',
        (t.shop.items || []).map(function (it) { return '<div class="tv-food"><span>' + esc(it.name) + (it.qty > 1 ? ' ×' + it.qty : '') + '</span><em>' + (it.price ? '¥' + money(it.price) : '—') + '</em></div>'; }).join('') +
        (t.shop.total ? '<div class="tv-cost"><div class="crow"><b>合计</b><b>¥' + money(t.shop.total) + '</b></div></div>' : '') +
        (t.shop.summary ? '<p>' + esc(t.shop.summary) + '</p>' : '')) : '') +

      ((j.nextWish || []).length ? card('下次想去', 'NEXT WISHLIST',
        '<div class="tv-chips">' + j.nextWish.map(function (n) { return '<i>' + esc(n) + '</i>'; }).join('') + '</div>') : '') +

      memoryCard(t) +
      '</div>' +

      spots.map(function (s) { return spotHTML(s); }).join('');

    TV.Setup.paint(sec);
    bindAdders(sec, t);
    TV.setFooter({ text: t.memoryWritten ? '已写进记忆 · 完成' : '存档，并写进他们的记忆', onClick: function () { J.finish(t); } });
  });

  function card(title, kicker, inner) {
    return '<div class="tv-jcard"><span class="kicker">' + kicker + '</span><h4>' + title + '</h4>' + inner + '</div>';
  }
  function footprintNames(t) {
    var names = [];
    (t.plan && t.plan.days || []).forEach(function (d) { var m = String(d.t || '').split(/[·\s]/)[0]; if (m && names.indexOf(m) < 0) names.push(m); });
    if (!names.length) names = [t.dest];
    return names;
  }
  function footprintPts(t) {
    var names = footprintNames(t).slice(0, 5);
    return names.map(function (n, i) { return '<span>' + (i + 1) + ' ' + esc(n) + '</span>'; }).join('');
  }
  function ticketStayCard(t) {
    var inner = '';
    if (t.tickets) {
      var r = t.tickets.route || {};
      inner += '<div class="tv-food"><span>' + esc(t.tickets.cls || '交通') + ' · ' + esc(r.from || '') + '→' + esc(r.to || '') + '</span><em>' + esc(r.depart || '') + ' - ' + esc(r.arrive || '') + '</em></div>';
    }
    if (t.hotel) inner += '<div class="tv-food"><span>' + esc(t.hotel.name) + '</span><em>' + t.hotel.nights + ' 晚 · ¥' + money(t.hotel.total) + '</em></div>';
    if (!inner) return '';
    return card('票根与房卡', 'TICKETS & STAY', inner);
  }
  function costCard(t, costs, byCat, total) {
    var budget = +t.budget || 0;
    var pct = budget ? Math.min(100, Math.round(total / budget * 100)) : 0;
    return card('分类花费账本', 'EXPENSES',
      '<div class="tv-cost">' + costs.map(function (c) {
        return '<div class="crow"><span class="cat">' + esc(c.cat || '其他') + '</span><span style="flex:1">' + esc(c.item || '') + '</span><b>¥' + money(c.amount) + '</b></div>';
      }).join('') +
      '<div class="sum"><span>合计 ' + (budget ? '/ 预算 ¥' + money(budget) : '') + '</span><b style="color:' + (total > budget ? '#c9705c' : '#3f7d78') + '">¥' + money(total) + (budget && total > budget ? '（超支）' : '') + '</b></div>' +
      (budget ? '<div class="tv-bar"><i style="width:' + pct + '%;' + (total > budget ? 'background:linear-gradient(90deg,#e8a48f,#d97b66)' : '') + '"></i></div>' : '') +
      '<div class="tv-add"><select id="cCat"><option>餐饮</option><option>交通</option><option>住宿</option><option>门票</option><option>采购</option><option>其他</option></select>' +
      '<input id="cItem" placeholder="项目"><input id="cAmt" inputmode="numeric" placeholder="金额" style="max-width:80px"><button id="addCost">记一笔</button></div></div>');
  }
  function memoryCard(t) {
    var n = (t.charIds || []).length;
    var autoN = Math.floor((t.road.round || 0) / (TV.Store.data.settings.autoN || 8));
    return card('记忆归档', 'MEMORY',
      '<div class="tv-mem">🧠 <div>' +
      (t.memoryWritten ? '总结已写入 ' + n + ' 位角色的记忆；途中自动总结约 ' + autoN + ' 段；采购记忆 ' + (t.shop && t.shop.memoryWritten ? '已写' : '未单独写') + '。'
        : '点底部按钮，把这趟总结写入 ' + n + ' 位角色的记忆。角色会记得具体选择，但逐轮总结仍跟随正文自动归档。') +
      '</div></div>');
  }
  function spotHTML(s) {
    var hero = (s.imgs || []).find(function (i) { return i.src; });
    return '<div class="tv-spotpage" style="margin-top:14px"><span class="kicker">SPOT NOTE</span><h4>' + esc(s.name) + '</h4>' +
      '<span class="sub">' + md(s.date) + '</span>' +
      '<div class="hero">' + (hero && hero.src ? '<img src="' + esc(hero.src) + '">' : '<div class="sc" data-sc="oldtown"></div>') + '</div>' +
      '<p>' + esc(s.text || '') + '</p>' +
      (s.signs || []).map(function (g) {
        var nm = g.name || (g.cid ? TV.paxInfo(g.cid).name : '角色');
        return '<div class="tv-sign"><b>' + esc(nm) + '</b><p>' + esc(g.text || '') + '</p></div>';
      }).join('') + '</div>';
  }
  function bindAdders(sec, t) {
    t.extras = t.extras || { costs: [], foods: [] };
    var ac = $('#addCost', sec);
    if (ac) ac.onclick = function () {
      var cat = $('#cCat', sec).value, item = $('#cItem', sec).value.trim(), amt = parseFloat($('#cAmt', sec).value) || 0;
      if (!item || !amt) { TV.toast('填一下项目和金额'); return; }
      t.extras.costs.push({ cat: cat, item: item, amount: amt }); TV.Store.upsert(t); TV.render('note');
    };
    var af = $('#addFood', sec);
    if (af) af.onclick = function () {
      var n = $('#foodN', sec).value.trim(), note = $('#foodNote', sec).value.trim();
      if (!n) return;
      t.extras.foods.push({ n: n, note: note }); TV.Store.upsert(t); TV.render('note');
    };
  }

  /* ---------- 归档 ---------- */
  J.finish = async function (t) {
    if (!t.memoryWritten) {
      TV.busy(true, '写进记忆', '');
      try {
        var text = '【旅行总结·' + t.dest + ' ' + md(t.startDate) + '】' +
          ((t.journal && t.journal.intro) || '') +
          ' 同行：' + TV.Setup.paxList(t).map(function (p) { return p.name; }).join('、') + '。' +
          '去了' + ((t.spots || []).map(function (s) { return s.name; }).join('、') || t.dest) + '。';
        var r = TV.AI.memory(t.charIds, text, { tripId: t.id, kind: 'summary' });
        t.memoryWritten = !!(r && r.ok);
        t.memoryResult = r;
      } catch (e) { TV.toast('记忆写入失败，可稍后重试'); }
      finally { TV.busy(false); }
    }
    t.status = 'done'; t.step = 'end'; TV.Store.upsert(t); TV.go('end');
  };

  TV.on('end', function (sec, t) {
    sec.innerHTML = '<div class="endw"><span class="eyebrow">ARCHIVED</span><div class="big">这趟<br><em>收好了</em></div>' +
      '<p>TRIP ' + esc(t.no) + ' · ' + esc(t.dest) + '<br>' + imgsOf(t).length + ' 张插图 · ' +
      (t.memoryWritten ? '已写进 ' + t.charIds.length + ' 位角色的记忆' : '记忆未写入（主存档未就绪）') + '<br>主页能看到它</p>' +
      '<button class="btn" id="backHome" style="margin-top:18px">回主页</button></div>';
    $('#backHome', sec).onclick = function () { TV.cur = null; TV.go(0); };
    TV.setFooter({ hidden: true });
  });
})();
