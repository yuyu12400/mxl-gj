/* 旅行 App —— AI 编排、交通转场、正文推进 */
(function () {
  'use strict';
  var TV = window.TV, $ = TV.$, $$ = TV.$$, esc = TV.esc, pad2 = TV.pad2, md = TV.md;
  var J = window.TVJourney = {};
  var SYS = '你是一个多人同行旅行故事的导演与叙事引擎。只输出严格 JSON，不要 markdown 代码块，不要解释。角色必须符合各自人设；若同行角色标注了「面具」，这次就按那个面具的身份、说话方式和与你的关系来写，不要混用其它面具的设定。用户的任何自由行动都要被接纳并合理推进；不要替用户做决定。';

  function charBrief(t) {
    return t.charIds.map(function (id) {
      var c = TV.charOf(id), p = TV.paxInfo(id), mk = TV.maskOf(t, id);
      return {
        cid: id, name: p.name,
        面具: mk ? mk.name : '',
        persona: String((mk && mk.persona) ? mk.persona : (c ? (c.persona || '') : '')).slice(0, 600)
      };
    });
  }
  function hist(t, key, n) {
    var arr = t[key] || [];
    return arr.slice(-(n || 12)).map(function (l) {
      var who = l.w === 'me' ? '用户' : (l.name || (l.cid ? TV.paxInfo(l.cid).name : '角色'));
      return who + '：' + l.text;
    }).join('\n');
  }
  function fail(e) { var m = (e && e.message) || String(e); TV.busy(false); TV.toast(m); throw e; }

  /* ---------- 议事 ---------- */
  J.openingTalk = async function (t) {
    TV.busy(true, '议事中', '他们正在看目的地和预算…');
    try {
      var ps = TV.Store.data.settings;
      var sys = SYS + '\n现在是旅行前议事。根据目的地、天数、预算、出发方式与角色人设，生成 3~5 条自然的讨论开场，角色之间可以有分歧和具体偏好。';
      var user = JSON.stringify({
        目的地: t.dest, 天数: t.days, 预算: t.budget, 出发日期: t.startDate,
        交通倾向: t.mode, 同行角色: charBrief(t)
      });
      var j = await TV.AI.json(sys, user, { maxTokens: 1400 });
      var lines = (j.lines || j.messages || (Array.isArray(j) ? j : []) || []).filter(Boolean);
      t.talk = t.talk || [];
      lines.forEach(function (l) {
        var cid = l.cid || (matchCid(t, l.name));
        t.talk.push({ w: cid ? 'a' : 'me', cid: cid, name: l.name || (cid ? TV.paxInfo(cid).name : ''), text: l.text || l.content || '', tm: TV.hhmm() });
      });
      if (!t.talk.length) throw new Error('议事没有返回内容，请重试');
      TV.Store.upsert(t);
      if (TV.view === 'talk') TV.render('talk');
    } catch (e) { fail(e); } finally { TV.busy(false); }
  };

  J.talkReply = async function (t, userText, draw) {
    TV.busy(true, '他们在商量', '');
    try {
      var sys = SYS + '\n用户刚在议事里说了一句话。生成 1~3 条其他角色的回应（可只有最相关的人说话），要推动决定，不要重复用户的话。';
      var user = JSON.stringify({ 目的地: t.dest, 天数: t.days, 预算: t.budget, 同行角色: charBrief(t), 已有讨论: hist(t, 'talk', 20), 用户刚说: userText });
      var j = await TV.AI.json(sys, user, { maxTokens: 1200 });
      (j.lines || j.messages || (Array.isArray(j) ? j : []) || []).forEach(function (l) {
        var cid = l.cid || matchCid(t, l.name);
        t.talk.push({ w: 'a', cid: cid, name: l.name || (cid ? TV.paxInfo(cid).name : '角色'), text: l.text || l.content || '', tm: TV.hhmm() });
      });
      TV.Store.upsert(t); draw && draw(); TV.render('talk');
    } catch (e) { fail(e); } finally { TV.busy(false); }
  };

  function matchCid(t, name) {
    if (!name) return t.charIds[0];
    var hit = t.charIds.filter(function (id) { var p = TV.paxInfo(id); return p.name && (name.indexOf(p.name) >= 0 || p.name.indexOf(name) >= 0); })[0];
    return hit || t.charIds[0];
  }

  /* ---------- 行程 + 酒店 + 推荐物品（同一次） ---------- */
  J.makePlan = async function (t) {
    TV.busy(true, '生成方案', '行程、酒店、要带的东西，一次想好…');
    try {
      var sys = SYS + '\n根据完整议事，输出定稿方案。必须严格符合此 JSON：\n' +
        '{"title":"这趟的小标题","modeSuggest":"air|train|car",' +
        '"budgetTip":"一句预算建议","sceneKey":"sea|oldtown|street|flat|station|road|sky 之一",' +
        '"days":[{"t":"当天主题","p":"具体安排，含节奏与餐饮偏好，40-80字"}],' +
        '"packs":[{"n":"物品名","must":false}],' +
        '"hotels":[{"name":"店名 · 特征","rate":"9.0","dist":"位置距离","kind":"sea|oldtown|flat|station",' +
        '"pos":"位置与周边介绍 50-90字","fac":["设施"],"rev":"模拟住客评价，注明是虚构示例","pol":"入住/取消政策",' +
        '"rooms":[{"t":"房型名","s":"面积床型特点","p":300}]}]}\n' +
        'packs 给 8~14 项；hotels 给 3 家，每家 2~3 个房型；价格为合理人民币。';
      var user = JSON.stringify({ 目的地: t.dest, 天数: t.days, 预算: t.budget, 出发日期: t.startDate, 交通倾向: t.mode, 同行角色: charBrief(t), 议事: hist(t, 'talk', 40) });
      var j = await TV.AI.json(sys, user, { maxTokens: 3200 });
      if (!j.days || !j.days.length) throw new Error('方案缺少每日行程');
      t.plan = j;
      t.hotel = { list: j.hotels || [], picked: null };
      t.step = 3; TV.Store.upsert(t);
      TV.go(3);
    } catch (e) { fail(e); } finally { TV.busy(false); }
  };

  /* ---------- 票 ---------- */
  J.makeTickets = async function (t, m) {
    TV.busy(true, '拟票中', m === 'car' ? '规划自驾路线…' : '按行程匹配班次与座位…');
    try {
      var pax = TV.Setup.paxList(t);
      var sys = SYS + '\n为一次多人旅行生成合理的交通票据信息（班次/时刻/价格/座位均为虚构规划，不要声称真实订票）。严格输出 JSON：\n' +
        '{"badge":"票面英文标识","cls":"舱位/席别",' +
        '"route":{"from":"城市简称","to":"城市简称","fromStation":"车站/机场全称","toStation":"","depart":"HH:MM","arrive":"HH:MM 或 次日HH:MM","duration":"2h50m / 4h32m / 1,680km"},' +
        '"grid":[["标签","值"]],' +
        '"seats":["23F","23E"],' +
        '"notes":[["01","标题","补充"]],' +
        '"eta":"从家到站点、提前多久、全程耗时的说明（可含 <b>）"}\n' +
        (m === 'car' ? '自驾时 grid 给里程/预计时长/过路费/油费/首日住宿等，seats 可留空。' : 'grid 6 项左右；seats 数量必须等于人数并尽量相邻。');
      var user = JSON.stringify({
        方式: m, 出发日期: t.startDate, 目的地: t.dest, 天数: t.days,
        出发城市: '德阳/成都（按方式合理选择）',
        乘客: pax.map(function (p) { return { cid: p.cid, name: p.name, gender: p.gender }; }),
        行程首日: (t.plan.days[0] || {}).t
      });
      var j = await TV.AI.json(sys, user, { maxTokens: 1800 });
      var items = pax.map(function (p, i) {
        return { cid: p.cid, name: p.name, gender: p.gender, idNo: p.idNo, seat: (j.seats || [])[i] || '' };
      });
      // 票面日期必须跟用户选的出发日期一致，不能由模型自由发挥
      var dstr = TV.md(t.startDate), wd = (function () { var d = new Date(String(t.startDate).replace(/-/g, '/')); return isNaN(d.getTime()) ? '' : '周' + '日一二三四五六'[d.getDay()]; })();
      var grid = (j.grid || []).map(function (row) {
        if (!Array.isArray(row)) return row;
        if (/日期|出发日|date/i.test(String(row[0] || ''))) return [row[0], dstr + (wd ? ' ' + wd : '')];
        return row;
      });
      if (!grid.some(function (row) { return Array.isArray(row) && /日期|出发日|date/i.test(String(row[0] || '')); })) {
        grid.splice(Math.min(1, grid.length), 0, ['日期', dstr + (wd ? ' ' + wd : '')]);
      }
      t.tickets = { mode: m, route: j.route || {}, grid: grid, notes: j.notes || [], eta: j.eta || '', badge: j.badge, cls: j.cls, items: items };
      TV.Store.upsert(t); TV.go(4);
    } catch (e) { fail(e); } finally { TV.busy(false); }
  };

  /* ---------- 采购正文 ---------- */
  J.shopContinue = async function (t, userText, draw) {
    if (userText) t.shop.lines.push({ w: 'me', text: userText });
    TV.busy(true, '店里', '他们正在挑…');
    try {
      var sys = SYS + '\n这是出发前的采购段落，发生在超市/户外店。生成 1~2 个自然段落或角色对话，有生活细节与角色互动，可包含具体商品与价格暗示。严格 JSON：{"lines":[{"cid":"角色id或留空","name":"名字","text":"内容"}]}';
      var j = await TV.AI.json(sys, JSON.stringify({ 目的地: t.dest, 同行角色: charBrief(t), 已采购对话: hist(t, 'shop.lines', 16), 用户刚说: userText || '（继续浏览）' }), { maxTokens: 1000 });
      (j.lines || []).forEach(function (l) {
        var cid = l.cid || matchCid(t, l.name);
        t.shop.lines.push({ w: cid ? 'a' : 'p', cid: cid, name: l.name || (cid ? TV.paxInfo(cid).name : ''), text: l.text || '' });
      });
      TV.Store.upsert(t); draw && draw();
    } catch (e) { fail(e); } finally { TV.busy(false); }
  };

  J.shopSettle = async function (t, draw) {
    TV.busy(true, '结账', '总结买了什么…');
    try {
      var sys = '把采购正文总结成购物小票。严格 JSON：{"items":[{"name":"商品","qty":1,"price":0}],"total":0,"summary":"一句话"}。只依据正文与推荐清单，不要编造正文里完全没出现的贵重物品；价格可合理估算。';
      var j = await TV.AI.json(sys, JSON.stringify({ 采购对话: hist(t, 'shop.lines', 40), 推荐清单: (t.plan.packs || []).map(function (x) { return typeof x === 'string' ? x : x.n; }) }), { maxTokens: 1200 });
      t.shop.items = j.items || [];
      t.shop.total = j.total || t.shop.items.reduce(function (s, x) { return s + (+x.price || 0) * (+x.qty || 1); }, 0);
      t.shop.summary = j.summary || '';
      t.shop.done = true; t.shop.mode = 'story';
      TV.Store.upsert(t); draw && draw();
      // 采购记忆即时写给每个同行角色
      var mem = '【旅行采购】在去' + t.dest + '前，和你一起采购：' + t.shop.items.map(function (x) { return x.name; }).join('、') + '。' + t.shop.summary;
      var r = TV.AI.memory(t.charIds, mem, { tripId: t.id, kind: 'shop' });
      t.shop.memoryWritten = !!(r && r.ok);
      TV.toast(t.shop.memoryWritten ? '已入物品栏，他们也记住了这段' : '已入物品栏（记忆稍后补写）');
    } catch (e) { fail(e); } finally { TV.busy(false); }
  };

  /* ---------- 转场 ---------- */
  J.depart = function (t) {
    var m = TV.resolvedMode(t);
    var tr = $('#transit');
    if (!tr) { TV.go(9); J.enterRoad(t); return; }
    var r = (t.tickets && t.tickets.route) || {};
    tr.setAttribute('data-t', m);
    setText('trBadge', m === 'train' ? 'RAILWAY' : m === 'air' ? 'BOARDING' : 'ROAD');
    setText('trK', m === 'train' ? (t.tickets.grid.find(g => g[0] === '车次') || [, 'D—'])[1] : m === 'air' ? (t.tickets.grid.find(g => g[0] === '航班') || [, 'MF—'])[1] : 'ROAD');
    setText('trA', r.from || t.dest); setText('trB', r.to || t.dest);
    var veh = $('#trVeh'); if (veh) veh.innerHTML = TV.VEH[m];
    var band = $('.tr-band');
    if (band) { var sk = m === 'car' ? 'road' : m === 'air' ? 'sky' : 'station'; band.dataset.sc = sk; band.innerHTML = TV.SCENES[sk] || ''; }
    setText('trT', m === 'train' ? '列车进站' : m === 'air' ? '准备起飞' : '上路了');
    setText('trSub', md(t.startDate) + ' · ' + (t.charIds.length + 1) + ' 人 · ' + (r.depart || ''));
    setText('trDestSub', (r.toStation || r.to || '') + ' · ' + (r.arrive || '') + ' 抵达');
    setText('trWm', r.to || t.dest);
    var a = $('#trA'), b = $('#trB');
    if (a) a.classList.add('on'); if (b) b.classList.remove('on');
    tr.classList.remove('on'); void tr.offsetWidth; tr.classList.add('on');
    setTimeout(function () { if (a) a.classList.remove('on'); if (b) b.classList.add('on'); }, 950);
    setTimeout(function () {
      tr.classList.remove('on');
      TV.go(9); J.enterRoad(t, true);
    }, 2100);
  };
  function setText(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }

  /* ---------- 正文 ---------- */
  J.enterRoad = async function (t, first) {
    TV.go(9);
    if (first && (!t.road.lines || !t.road.lines.length)) await J.roadTurn(t, null, true);
  };

  J.roadSend = async function (t, text) {
    if (text) t.road.lines.push({ role: 'me', text: text, round: t.road.round });
    await J.roadTurn(t, text || null, false);
  };

  J.roadTurn = async function (t, action, opening) {
    var set = TV.Store.data.settings;
    TV.busy(true, opening ? '正文开场生成中' : '剧情推进中', '');
    try {
      var sys = SYS + '\n现在是旅行正文，采用第三人称叙事（用户是“你”）。正文长度约 ' + set.len + ' 字（可按内容自然浮动）。' +
        '允许剧情偏离原行程，用户可能临时改主意。严格输出 JSON：\n' +
        '{"loc":"当前地点短语","paras":[{"name":"若为角色台词/动作可填角色名，纯旁白留空","text":"一段正文"}],' +
        '"opts":["选项1","选项2","选项3"],' +
        '"spotEnd":false,"spotName":"若一个景点/段落自然结束，给景点名，否则空",' +
        '"scenePrompt":"若到了值得画的新场景，给英文/中文画面提示词，否则空",' +
        '"recordPrompt":"从本轮剧情挑一个最有画面感的瞬间的描述，用于旅行记录图"}';
      var msgs = [
        { role: 'system', content: sys },
        { role: 'user', content: JSON.stringify({
          目的地: t.dest, 天数: t.days, 当前: t.road.loc, 行程: t.plan.days,
          同行角色: charBrief(t), 历史正文: hist(t, 'road.lines', 14),
          用户行动: action || (opening ? '旅程开始：大家在约定的出站口/集合点会合，生成开场。' : '继续推进')
        }) }
      ];
      var j = await TV.AI.json(sys, msgs.slice(1), { maxTokens: 2200 });
      t.road.loc = j.loc || t.road.loc || t.dest;
      t.road.round = (t.road.round || 0) + 1;
      var round = t.road.round;
      (j.paras || []).forEach(function (p) {
        t.road.lines.push({ role: p.name ? 'ai' : 'narr', name: p.name || '', text: p.text || '', round: round, imgs: [] });
      });
      t.road.opts = (j.opts || []).slice(0, 3);
      // 图片编排
      var lastLine = t.road.lines.filter(function (l) { return l.round === round; }).pop();
      var isNewScene = opening || (j.scenePrompt && t.road.lastScenePrompt !== j.scenePrompt);
      if (isNewScene && j.scenePrompt) t.road.lastScenePrompt = j.scenePrompt;
      if (lastLine) {
        if (set.scene && isNewScene && j.scenePrompt) {
          await attachImage(t, lastLine, j.scenePrompt, 'SCENE', round, true);
        }
        if (set.img && round % (set.every || 5) === 0) {
          var n = Math.max(1, set.batch || 1);
          var basePrompt = j.recordPrompt || j.scenePrompt || (lastLine.text || '').slice(0, 80);
          await attachBatch(t, lastLine, basePrompt, 'MEMORY', round, n);
        } else if (!set.img && round % (set.every || 5) === 0) {
          lastLine.imgs.push({ sim: true, type: 'MEMORY', desc: j.recordPrompt || '文字模拟图：这一轮最有画面感的瞬间（已关闭生图）。', round: round });
        }
      }
      if (j.spotEnd && j.spotName) { t.road.askSpot = { name: j.spotName, round: round }; }
      TV.Store.upsert(t);
      if (TV.view === 'road') TV.render('road');
      // 按 N 轮自动总结进记忆
      if (set.autoMem && round - (t.road.autoMemAt || 0) >= (set.autoN || 8)) {
        J.autoSummarize(t);
      }
    } catch (e) { fail(e); } finally { TV.busy(false); }
  };

  async function attachImage(t, line, prompt, type, round, scene) {
    var img = { type: type, round: round, desc: prompt, prompt: prompt, src: '', loading: true };
    line.imgs = line.imgs || []; line.imgs.push(img);
    try {
      var srcs = await TV.AI.imgs(prompt, { n: 1, size: '1024x1024' });
      img.src = srcs[0] || ''; img.loading = false;
      t.imgs = t.imgs || []; t.imgs.push({ src: img.src, desc: prompt, type: type, round: round, scene: scene });
    } catch (e) {
      img.loading = false; img.sim = true; img.desc = prompt + '（生图失败，显示文字画面）';
    }
  }
  // 一次生图请求返回多张旅行记录图
  async function attachBatch(t, line, prompt, type, round, n) {
    var imgs = [];
    for (var k = 0; k < n; k++) {
      var img = { type: type, round: round, desc: prompt + (n > 1 ? '（瞬间 ' + (k + 1) + '）' : ''), prompt: prompt, src: '', loading: true };
      line.imgs = line.imgs || []; line.imgs.push(img); imgs.push(img);
    }
    try {
      var srcs = await TV.AI.imgs(prompt, { n: n, size: '1024x1024' });
      imgs.forEach(function (img, i) {
        img.src = srcs[i] || srcs[0] || ''; img.loading = false;
        if (img.src) (t.imgs = t.imgs || []).push({ src: img.src, desc: img.desc, type: type, round: round });
      });
    } catch (e) {
      imgs.forEach(function (img) { img.loading = false; img.sim = true; img.desc = img.desc + '（生图失败，显示文字画面）'; });
    }
  }

  J.autoSummarize = async function (t) {
    try {
      var from = t.road.autoMemAt || 0;
      var chunk = t.road.lines.filter(function (l) { return l.round > from; }).map(function (l) { return (l.name || '你') + '：' + l.text; }).join('\n');
      if (!chunk.trim()) return;
      var sum = await TV.AI.chat('把这段旅行正文压缩成几条角色会记住的共同经历与选择，120字内，只写事实与情绪，不要写总结腔。', [{ role: 'user', content: chunk }], { maxTokens: 400 });
      var r = TV.AI.memory(t.charIds, '【旅行·' + t.dest + '第' + (t.road.round) + '轮】' + sum, { tripId: t.id, kind: 'auto' });
      t.road.autoMemAt = t.road.round; TV.Store.upsert(t);
      TV.toast(r.ok ? '这一段已自动写进他们的记忆' : '记忆写入未成功（主存档未就绪）');
    } catch (e) { /* 静默，不打断正文 */ }
  };

  J.makeSpotNote = async function (t, name) {
    TV.busy(true, '做景点手账', '复用这一站已有的图…');
    try {
      var imgs = (t.imgs || []).filter(function (i) { return i.round <= t.road.round; }).slice(-4);
      var j = await TV.AI.json('为旅行中的一个景点生成一页手账。严格 JSON：{"text":"80-140字叙事","signs":[{"cid":"角色id","name":"名字","text":"角色口吻的一句便利贴"}]}',
        JSON.stringify({ 景点: name, 正文: hist(t, 'road.lines', 30), 角色: charBrief(t) }), { maxTokens: 900 });
      t.spots = t.spots || [];
      t.spots.push({ name: name, date: t.startDate, text: j.text, signs: j.signs || [], imgs: imgs, round: t.road.round });
      t.road.askSpot = null; TV.Store.upsert(t);
      TV.toast('已生成「' + name + '」手账页');
      if (TV.view === 'road') TV.render('road');
    } catch (e) { fail(e); } finally { TV.busy(false); }
  };
  J.skipSpot = function (t) { t.road.askSpot = null; TV.Store.upsert(t); TV.render('road'); };

  /* ---------- 设置抽屉 ---------- */
  J.syncSettings = function () {
    var s = TV.Store.data.settings;
    function on(id, v) { var el = $(id); if (el) el.classList.toggle('on', !!v); }
    on('#swImg', s.img); on('#swScene', s.scene); on('#swAutoMem', s.autoMem);
    $$('#segEvery button').forEach(function (b) { b.classList.toggle('on', +b.dataset.n === s.every); });
    $$('#segBatch button').forEach(function (b) { b.classList.toggle('on', +b.dataset.n === s.batch); });
    $$('#segLen button').forEach(function (b) { b.classList.toggle('on', +b.dataset.n === s.len); });
    $$('#segAutoN button').forEach(function (b) { b.classList.toggle('on', +b.dataset.n === s.autoN); });
    var rs = $('#roadSet'); if (rs) rs.textContent = s.every + ' 轮 / ' + s.batch + ' 张 / ' + s.len + ' 字';
    var ss = $('#shopSet'); if (ss) ss.textContent = s.len + ' 字';
    var eg = $('#egEvery'); if (eg) eg.textContent = '每 ' + s.every + ' 轮，从剧情里挑';
  };
  J.ensureMemDrawer = function () {
    var card = $('#setD .setcard');
    if (!card || $('#swAutoMem')) return;
    var div = document.createElement('div');
    div.innerHTML =
      '<div class="setrow"><div class="txt"><b>按轮数自动总结进记忆</b><p>每隔 N 轮把正文压缩，写入同行角色的记忆</p></div>' +
      '<button class="sw on" id="swAutoMem" aria-pressed="true"></button></div>' +
      '<div class="setrow"><div class="txt"><b>每几轮自动总结</b><p>类似线下聊天的分段记忆</p></div>' +
      '<div class="seg" id="segAutoN"><button data-n="5">5</button><button data-n="8">8</button><button data-n="12">12</button></div></div>';
    while (div.firstChild) card.appendChild(div.firstChild);
  };
  J.bindDrawer = function () {
    J.ensureMemDrawer();
    var s = TV.Store.data.settings;
    $('#swImg').onclick = function () { s.img = !s.img; TV.Store.save(); J.syncSettings(); };
    $('#swScene').onclick = function () { s.scene = !s.scene; TV.Store.save(); J.syncSettings(); };
    var am = $('#swAutoMem'); if (am) am.onclick = function () { s.autoMem = !s.autoMem; TV.Store.save(); J.syncSettings(); };
    $$('#segEvery button').forEach(function (b) { b.onclick = function () { s.every = +b.dataset.n; TV.Store.save(); J.syncSettings(); }; });
    $$('#segBatch button').forEach(function (b) { b.onclick = function () { s.batch = +b.dataset.n; TV.Store.save(); J.syncSettings(); }; });
    $$('#segLen button').forEach(function (b) { b.onclick = function () { s.len = +b.dataset.n; TV.Store.save(); J.syncSettings(); }; });
    $$('#segAutoN button').forEach(function (b) { b.onclick = function () { s.autoN = +b.dataset.n; TV.Store.save(); J.syncSettings(); }; });
    var lc = $('#lenCustom'); if (lc) lc.oninput = function () { var v = parseInt(this.value, 10); if (v > 0) { s.len = v; TV.Store.save(); J.syncSettings(); } };
  };

  /* ---------- 正文视图 ---------- */
  TV.on('road', function (sec, t) {
    var r = t.road, s = TV.Store.data.settings;
    sec.innerHTML = '<div class="loc"><span class="l" id="locName">' + esc(r.loc || ('DAY · ' + t.dest)) + '</span>' +
      '<span class="t"><button class="setbtn" id="roadSet">' + s.every + ' 轮 / ' + s.batch + ' 张 / ' + s.len + ' 字</button></span></div>' +
      '<div class="sb" id="roadBody"></div>' +
      (r.askSpot ? '<div class="tv-ask" id="spotAsk"><b>「' + esc(r.askSpot.name) + '」告一段落</b><span>用这一站已有的图生成一页手账吗？不会额外生图。</span><div><button id="spotYes">生成手账</button><button id="spotNo">跳过</button></div></div>' : '') +
      '<div class="tap" id="tap"><i></i><span>点一下，继续</span></div>' +
      '<div class="acts" id="acts">' + (r.opts || []).map(function (o, i) {
        return '<button class="act" data-i="' + i + '"><span class="a">' + 'ABC'[i] + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="typed" style="margin-top:13px"><input id="roadIn" placeholder="或者直接写你要做什么、说什么…" autocomplete="off"><button id="roadGo">写</button></div>' +
      '<button class="btn" id="endTrip" style="width:100%;margin-top:12px;background:none;color:var(--ink);box-shadow:inset 0 0 0 1.5px rgba(133,112,173,.3)">结束旅程，做总结手账</button>';
    var body = $('#roadBody', sec);
    body.innerHTML = (r.lines || []).map(renderLine).join('');
    TV.Setup.paint(body);
    body.scrollTop = body.scrollHeight;
    $$('.pic', body).forEach(function (f) {
      f.onclick = function () {
        $('#shTitle').textContent = f.dataset.title || '旅行记录';
        $('#shDesc').textContent = f.dataset.desc || '';
        var m = $('#sheet .meta2'); if (m) m.innerHTML = '<span>' + (f.dataset.round ? '来自正文第 ' + f.dataset.round + ' 轮' : '') + '</span>';
        $('#sheet').classList.add('on');
      };
    });
    $('#roadSet', sec).onclick = TV.openDrawer;
    $('#tap', sec).onclick = function () { J.roadSend(t, null); };
    $$('#acts .act', sec).forEach(function (a) {
      a.onclick = function () { J.roadSend(t, r.opts[+a.dataset.i]); };
    });
    function send() { var inp = $('#roadIn', sec), v = inp.value.trim(); if (!v) return; inp.value = ''; J.roadSend(t, v); }
    $('#roadGo', sec).onclick = send;
    $('#roadIn', sec).addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
    $('#endTrip', sec).onclick = function () { TV.go(10); window.TVJournal.build(t); };
    if (r.askSpot) {
      $('#spotYes', sec).onclick = function () { J.makeSpotNote(t, r.askSpot.name); };
      $('#spotNo', sec).onclick = function () { J.skipSpot(t); };
    }
    TV.setFooter({ hidden: true });
    J.bindDrawer(); J.syncSettings();
  });

  function renderLine(l) {
    var name = l.role === 'me' ? '' : (l.name ? '<b style="color:var(--mint-d)">' + esc(l.name) + '：</b>' : '');
    var cls = l.role === 'me' ? ' class="me"' : '';
    var figs = (l.imgs || []).map(function (im) {
      var media = im.src
        ? '<img src="' + esc(im.src) + '" style="width:100%;display:block;object-fit:cover" alt="">'
        : '<div class="sc" data-sc="' + (im.type === 'SCENE' ? 'street' : 'window') + '"></div>';
      return '<figure class="pic" data-title="' + esc(im.type === 'SCENE' ? 'SCENE · 场景图' : 'MEMORY · 旅行记录') + '" data-desc="' + esc(im.desc || '') + '" data-round="' + (im.round || '') + '">' +
        '<span class="tag2">' + (im.type === 'SCENE' ? 'SCENE' : 'MEMORY') + ' ' + pad2(im.round || 1) + '</span>' +
        media + '<div class="cap"><b>' + esc((im.desc || '').slice(0, 22)) + '</b><em>' + (im.loading ? '生成中…' : '点击看描述') + '</div></figure>';
    }).join('');
    return '<p' + cls + '>' + name + esc(l.text) + '</p>' + figs;
  }

  // sheet 关闭（外壳节点只绑定一次）
  setTimeout(function () {
    var c = $('#sheetClose'), s = $('#sheet');
    if (c) c.onclick = function () { s.classList.remove('on'); };
    if (s) s.onclick = function (e) { if (e.target === s) s.classList.remove('on'); };
  }, 0);
})();
