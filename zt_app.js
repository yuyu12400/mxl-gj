/* ================= 铸调 App · 文风协议报 ================= */
(function () {
  if (window.__mxgZtReady) return;
  window.__mxgZtReady = true;

  var K = 'mxg_zt_v1';
  var SEGDEF = { tone: '核心基调', sny: '句法节奏', lex: '词汇偏好', rht: '修辞风格', emo: '情绪基调', pov: '叙事视角', ex: '范例', ban: '绝对禁令', guard: '生成前自检', call: '调用语法' };
  var ORDER = ['tone', 'sny', 'lex', 'rht', 'emo', 'pov', 'ex', 'ban'];

  var TPL = [
    { id: 't1', name: '标准八段', n: '栏目一', segs: ORDER.slice(), guard: true, call: false,
      d: '八段写全，末尾带四步生成前自检。适合长文、连载、要反复复用的调子。' },
    { id: 't2', name: '精简五段', n: '栏目二', segs: ['tone', 'sny', 'lex', 'ex', 'ban'], guard: false, call: false,
      d: '只留最能约束输出的五段。适合短篇、短视频文案、一次性段落试写。' },
    { id: 't3', name: '顾问版', n: '栏目三', segs: ORDER.slice(), guard: true, call: true,
      d: '多一个调用语法块：精准调用、模糊调用、双调融合。适合一次管很多张调。' },
    { id: 't4', name: '你的模板', n: '投稿', segs: [], guard: false, call: false, custom: true,
      d: '把整份模板粘进来或选文件，认到几个板块就按几个板块出卡。' }
  ];

  var GUARD = [
    '意象脱敏：只取这张调的氛围质地，不准自动绑定到某类刻板场景（校园／机场／雨天／暗恋等）。',
    '情绪受力自检：动笔前判断这句话是向内压的还是向外放的？变直白、变倾诉，删掉重写。',
    '反 AI 作文病：禁止用抽象情绪词直接命名感受；禁止段尾升华、总结、点题。',
    '范例隔离：范例只示范配方比例，禁止照搬其中的具体动作与物品。'
  ];
  var CALL = [
    '精准调用：//Request: 调名 → 直接按本协议输出文字。',
    '模糊调用：//Request: 一半这种感觉 + 几句模糊描述 → 先问清方向，再按本协议输出。',
    '双调融合：//Fuse: 调A + 调B → 只取 B 的一项（如冷、细）叠加到 A，不取平均。'
  ];

  /* 不内置任何文风：列表一开始是空的，全部由用户自己铸 */
  var SKEL = { tone: '', sny: '', lexPre: '', lexBan: [], rht: '', emo: '', pov: '', exGood: '', exBad: '', exWhy: '', ban: [], cust: {} };

  var S = { page: 'list', tab: 'list', cardId: '', tpl: 't1', customRaw: '', customSegs: [], editing: false, busy: false, probes: {}, demos: {}, demoCard: '', why: false };
  var cards = [];

  /* ---------- 存取 ---------- */
  function load() {
    var raw = null;
    try { raw = window.__mxgLVGet ? window.__mxgLVGet(K) : localStorage.getItem(K); } catch (e) { raw = null; }
    var o = null;
    try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    if (o && Array.isArray(o.cards)) {
      // 旧版内置的两张示例卡清掉，只留用户自己铸的
      cards = o.cards.filter(function (c) { return c && c.id !== 'c1' && c.id !== 'c2'; });
      S.tpl = o.tpl || 't1'; S.customRaw = o.customRaw || ''; S.customSegs = o.customSegs || [];
      S.probes = o.probes || {}; S.demos = o.demos || {};
      var keep = '';
      for (var q = 0; q < cards.length; q++) if (cards[q].id === o.cardId) { keep = o.cardId; break; }
      S.cardId = keep || (cards.length ? cards[0].id : '');
    } else {
      cards = []; S.probes = {}; S.demos = {}; S.cardId = '';
    }
  }
  function save() {
    var o = { cards: cards, tpl: S.tpl, customRaw: S.customRaw, customSegs: S.customSegs, cardId: S.cardId, probes: S.probes, demos: S.demos };
    var str = JSON.stringify(o);
    try { if (window.__mxgLVSet) window.__mxgLVSet(K, str); else localStorage.setItem(K, str); } catch (e) {}
  }
  function cardById(id) {
    for (var i = 0; i < cards.length; i++) if (cards[i].id === id) return cards[i];
    return null;
  }
  function card() {
    for (var i = 0; i < cards.length; i++) if (cards[i].id === S.cardId) return cards[i];
    return cards.length ? cards[0] : null;
  }
  function tplById(id) { for (var i = 0; i < TPL.length; i++) if (TPL[i].id === id) return TPL[i]; return TPL[0]; }
  function curTpl() { return tplById(S.tpl); }
  function activeSegs(c) {
    var t = tplById(c.tpl || 't1');
    if (t.custom) return (S.customSegs && S.customSegs.length) ? S.customSegs : [];
    return t.segs;
  }
  function hasGuard(c) { var t = tplById(c.tpl || 't1'); return !t.custom && !!t.guard; }
  function hasCall(c) { var t = tplById(c.tpl || 't1'); return !t.custom && !!t.call; }

  /* ---------- 文本生成 ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function segTitle(k) { return k.indexOf('x:') === 0 ? k.slice(2) : (SEGDEF[k] || k); }

  function buildRaw(c) {
    if (c.rawOverride) return c.rawOverride;
    var t = tplById(c.tpl || 't1'), segs = activeSegs(c), out = [];
    var struct = t.custom ? (segs.length + ' 个板块（自定义模板）') : (t.name + '（' + segs.length + ' 板块' + (t.guard ? ' + 自检' : '') + '）');
    out.push('# 文风协议 · ' + (c.name || ''));
    out.push('');
    out.push('> 结构：' + struct + ' · v' + (c.ver || 1));
    out.push('> 用法：整份当作系统提示词；写前读末尾自检，写完逐条复查。');
    for (var i = 0; i < segs.length; i++) {
      var k = segs[i], n = i + 1;
      out.push('');
      if (k === 'lex') {
        out.push('## ' + n + '. 词汇偏好');
        out.push('');
        out.push('偏好词：' + (c.segs.lexPre || ''));
        if (c.segs.lexBan && c.segs.lexBan.length) out.push('禁用词（出现即判废，整段重写）：' + c.segs.lexBan.join('、'));
      } else if (k === 'ex') {
        out.push('## ' + n + '. 范例');
        out.push('');
        out.push('**正面范例**');
        out.push(c.segs.exGood || '');
        out.push('**负面范例**');
        out.push(c.segs.exBad || '');
        out.push('**错在哪**：' + (c.segs.exWhy || ''));
      } else if (k === 'ban') {
        out.push('## ' + n + '. 绝对禁令');
        out.push('');
        (c.segs.ban || []).forEach(function (b) { out.push('- ' + b); });
      } else if (k.indexOf('x:') === 0) {
        out.push('## ' + n + '. ' + k.slice(2));
        out.push('');
        out.push((c.segs.cust || {})[k.slice(2)] || '（本板块待铸）');
      } else {
        out.push('## ' + n + '. ' + SEGDEF[k]);
        out.push('');
        out.push(c.segs[k] || '');
      }
    }
    if (hasGuard(c)) {
      out.push('');
      out.push('附：生成前自检');
      GUARD.forEach(function (g, i) { out.push((i + 1) + '. ' + g); });
    }
    if (hasCall(c)) {
      out.push('');
      out.push('附：调用语法');
      CALL.forEach(function (g, i) { out.push((i + 1) + '. ' + g); });
    }
    out.push('');
    out.push('完');
    return out.join('\n');
  }

  function inline(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'); }
  function mdToHtml(md) {
    var lines = String(md || '').split('\n'), out = [], i = 0;
    var buf = [];
    function flushP() { if (buf.length) { out.push('<p>' + buf.map(inline).join('<br>') + '</p>'); buf = []; } }
    function flushL(tag, arr) { if (arr.length) out.push('<' + tag + '>' + arr.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</' + tag + '>'); }
    var ul = [], ol = [];
    function flushList() { flushL('ul', ul); ul = []; flushL('ol', ol); ol = []; }
    while (i < lines.length) {
      var ln = lines[i];
      if (/^#\s/.test(ln)) { flushP(); flushList(); out.push('<h1' + (String(ln).length > 26 ? ' class="lg"' : '') + '>' + inline(ln.replace(/^#\s/, '')) + '</h1>'); i++; continue; }
      if (/^##\s/.test(ln)) { flushP(); flushList(); out.push('<h2>' + inline(ln.replace(/^##\s/, '')) + '</h2>'); i++; continue; }
      if (/^附：/.test(ln)) { flushP(); flushList(); out.push('<h2>' + inline(ln) + '</h2>'); i++; continue; }
      if (/^>\s?/.test(ln)) {
        flushP(); flushList();
        var qs = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { qs.push(inline(lines[i].replace(/^>\s?/, ''))); i++; }
        out.push('<div class="zt-lead">' + qs.join('<br>') + '</div>');
        continue;
      }
      if (/^[-*]\s/.test(ln)) { flushP(); ol = []; ul.push(ln.replace(/^[-*]\s/, '')); i++; continue; }
      if (/^\d+[.、]\s?/.test(ln)) { flushP(); ul = []; ol.push(ln.replace(/^\d+[.、]\s?/, '')); i++; continue; }
      if (!ln.trim()) { flushP(); flushList(); i++; continue; }
      if (/^完$/.test(ln.trim())) { flushP(); flushList(); out.push('<div class="endmark">完</div>'); i++; continue; }
      buf.push(ln); i++;
    }
    flushP(); flushList();
    return out.join('');
  }

  /* ---------- AI ---------- */
  function apiCfg() {
    var d = null; try { d = window.db || null; } catch (e) { d = null; }
    var a = (d && d.apiSettings) || null;
    if (!a) { try { a = JSON.parse(localStorage.getItem('mxg_api') || 'null'); } catch (e) { a = null; } }
    if (!a) return { url: '', key: '', model: '' };
    return { url: a.url || a.baseUrl || a.apiBase || a.endpoint || '', key: a.key || a.apiKey || a.token || '', model: a.model || a.chatModel || '' };
  }
  async function ztAI(system, user, maxTokens) {
    var c = apiCfg();
    if (!c.url || !c.key || !c.model) { var e0 = new Error('还没在 API 设置里配好接口地址 / 密钥 / 模型'); e0.code = 'NO_API'; throw e0; }
    if (typeof window.offlineRequest !== 'function') { var e1 = new Error('主 API 通道还没准备好，等几秒再试'); e1.code = 'NO_CHANNEL'; throw e1; }
    var raw = await window.offlineRequest(system, [{ role: 'user', content: user }], maxTokens || 3200, true, null, null,
      { url: c.url, key: c.key, model: c.model });
    if (raw && typeof raw === 'object') raw = raw.content || raw.text || raw.result || raw.message || JSON.stringify(raw);
    return String(raw == null ? '' : raw);
  }
  function pickJson(txt) {
    var s = String(txt || '').replace(/```json/gi, '```').replace(/```/g, '');
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    var body = s.slice(a, b + 1);
    try { return JSON.parse(body); } catch (e) {}
    // 去掉中文引号/尾逗号再试
    try { return JSON.parse(body.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1')); } catch (e) { return null; }
  }

  var SYS_CAST = [
    '你是「铸调」——把一句模糊的调子铸成一整份可直接复制使用的文风协议。',
    '铁律：文风是文字本身的组织方式（选词、句法、段落推进、节奏、语气），属于写作，不属于被写的人。协议只能约束文字怎么写，绝不规定人物性格、身份、情节、题材。',
    '用冷静的文风可以写一个热烈的人；用华丽的文风可以写一个寡言的人——人不变，变的是文字形态。',
    '同一张调能拿去写任何题材：一悲的调也能写甜蜜恋爱，只是用它的方式写。所以协议里不出现「适合写…」「用于…场景」这类限定，也不绑定情绪对象；任何一句会让人看出「这只能写某种故事」的话，都得改掉。',
    '禁忌条目要写成「这套文字不做的事」的陈述句，不写成「禁止XX」的命令句。',
    '文字要具体、能落地，不用形容词堆砌，不出现「氛围感」这类空话。',
    '另外要为这张调留下思路：每条判断给一句依据——为什么这样定句子长短、为什么禁这几个词、为什么范例这么写，说人话，第一人称「我」，不要流程套话。',
    '只输出一个 JSON 对象，不要任何解释、不要 markdown 代码块围栏。'
  ].join('\n');

  function castUserPrompt(desc, tpl, exist) {
    var segs = tpl.custom ? (S.customSegs || []) : tpl.segs;
    var need = segs.map(function (k) {
      if (k === 'lex') return 'lexPre(偏好词,用顿号分隔) / lexBan(禁用词数组)';
      if (k === 'ex') return 'exGood(正面范例一段) / exBad(负面范例一段) / exWhy(错在哪一句)';
      if (k === 'ban') return 'ban(4条数组,陈述句)';
      if (k.indexOf('x:') === 0) return 'cust["' + k.slice(2) + '"](该板块正文)';
      return k + '(该板块正文)';
    }).join('；');
    var p = '要铸的调子：' + desc + '\n\n当前模板「' + tpl.name + '」需要的板块字段：' + need + '\n';
    if (exist) p += '\n这是上一版协议全文（改动方向见上，保留其中仍然有效的部分，只改需要的）：\n' + buildRaw(exist) + '\n';
    p += '\n输出 JSON 结构：{"name":"调子名(简短,不超过12字)","why":["为什么这样定句式：...","为什么禁这几个词：...","为什么范例这么写：..."],"segs":{...上面要的字段...}}';
    p += '\nwhy 写 3 到 6 条，每条一句话，讲你怎么判断的，不要复述条款。';
    return p;
  }

  function fillCard(nc, obj) {
    var sg = obj.segs || obj;
    var s = nc.segs || {};
    ['tone', 'sny', 'rht', 'emo', 'pov', 'exGood', 'exBad', 'exWhy'].forEach(function (k) {
      if (typeof sg[k] === 'string' && sg[k].trim()) s[k] = String(sg[k]).trim();
    });
    if (typeof sg.lexPre === 'string') s.lexPre = sg.lexPre.trim();
    if (Array.isArray(sg.lexBan)) s.lexBan = sg.lexBan;
    if (Array.isArray(sg.ban)) s.ban = sg.ban;
    if (sg.cust && typeof sg.cust === 'object') s.cust = Object.assign({}, s.cust || {}, sg.cust);
    nc.segs = s;
    if (Array.isArray(obj.why)) nc.why = obj.why.filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, 8);
    if (obj.name) nc.name = String(obj.name).trim();
    return nc;
  }

  /* ---------- 模板解析（整份文本） ---------- */
  var FUZZ = [
    [/(禁|红线|底线|不做|不要)/, 'ban'],
    [/(范例|示例|示范|样例|例子)/, 'ex'],
    [/(修辞|意象|比喻)/, 'rht'],
    [/(情绪|语气|感受)/, 'emo'],
    [/(视角|叙事|人称|距离)/, 'pov'],
    [/(词|用词|词汇|偏好词)/, 'lex'],
    [/(句|节奏|标点|语法)/, 'sny'],
    [/(基调|气质|氛围|核心|总)/, 'tone']
  ];
  function fuzzySeg(name) {
    for (var i = 0; i < FUZZ.length; i++) if (FUZZ[i][0].test(name)) return FUZZ[i][1];
    return null;
  }
  function parseSegs(txt) {
    var lines = String(txt || '').split('\n'), blocks = [], cur = null;
    function start(name) { cur = { name: name.trim(), key: null, lines: [] }; blocks.push(cur); }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i], m = null;
      if ((m = ln.match(/^#{2,4}\s*(.+)$/))) { start(m[1].replace(/^[\d.、）)\s]+/, '')); continue; }
      if ((m = ln.match(/^\s*([一二三四五六七八九十]+)\s*[、.．]\s*(.+)$/))) { start(m[2]); continue; }
      if ((m = ln.match(/^\s*(\d{1,2})\s*[、.．)]\s*(.+)$/))) { start(m[2]); continue; }
      if (/^#\s/.test(ln)) continue;
      if (cur) cur.lines.push(ln);
    }
    var out = [];
    blocks.forEach(function (b) {
      var body = b.lines.join('\n').trim();
      var k = fuzzySeg(b.name);
      if (!body && !k) return;
      if (k && out.indexOf(k) < 0 && ORDER.indexOf(k) >= 0) { out.push(k); b.key = k; }
      else { var key = 'x:' + b.name; out.push(key); b.key = key; }
      b.body = body;
    });
    return { order: out, blocks: blocks.filter(function (b) { return b.body; }) };
  }

  /* ---------- 渲染 ---------- */
  function toast(msg) {
    var el = document.getElementById('zt-toast');
    if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(el.__t); el.__t = setTimeout(function () { el.classList.remove('on'); }, 1800);
  }
  function mask(on, txt) {
    var el = document.getElementById('zt-mask');
    if (!el) return;
    if (!on) { el.style.display = 'none'; return; }
    el.style.display = 'flex';
    el.innerHTML = '<div class="tx"><b>' + esc(txt || '正在铸') + '</b>整份协议一次出完，稍等</div>';
  }

  function shell(bodyHtml) {
    var t = curTpl();
    var d = new Date();
    var ymd = ['二〇二六年', '十二月', '三十日'];
    try {
      var mm = d.getMonth() + 1, dd = d.getDate();
      var cn = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
      ymd = ['二〇' + String(d.getFullYear()).slice(2).replace(/(\d)/g, function (x) { var m = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九']; return m[+x]; }) + '年', cn[mm - 1] + '月', dd + '日'];
    } catch (e) {}
    var tabs = [['list', '第一版', '我的调'], ['tpl', '第二版', '模板'], ['probe', '第三版', '试笔'], ['demo', '第四版', '示例']];
    return '<div class="zt-mast">'
      + '<div class="zt-top">'
      + '<button class="zt-back" id="zt-back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>'
      + '<div class="zt-title"><h1 class="zt-logo">铸<em>调</em></h1></div>'
      + '<div class="zt-issue">第 ' + Math.max(cards.length, 1) + ' 期<br>' + ymd.join('') + '<br>文风协议报</div>'
      + '</div>'
      + '<div class="zt-sub"><span>原创文风</span><span>·</span><span>按模板成章</span><i></i><span>' + esc(t.name) + '</span></div>'
      + '</div>'
      + '<div class="zt-rule"></div>'
      + '<div class="zt-tabs">' + tabs.map(function (x) {
        return '<button data-zt-tab="' + x[0] + '" class="' + (S.tab === x[0] ? 'on' : '') + '"><i>' + x[1] + '</i><b>' + x[2] + '</b></button>';
      }).join('') + '</div>'
      + '<div class="zt-body" id="zt-body">' + bodyHtml + '</div>'
      + '<div class="zt-toast" id="zt-toast"></div>'
      + '<div class="zt-mask" id="zt-mask" style="display:none"></div>';
  }

  function pageList() {
    var items = cards.length ? cards.map(function (c, i) {
      var segs = activeSegs(c), t = tplById(c.tpl || 't1');
      var first = '';
      try { first = String(c.segs.tone || '').replace(/\s+/g, '').slice(0, 56) + '…'; } catch (e) {}
      var dots = '';
      for (var d = 0; d < 8; d++) dots += '<i class="' + (d < segs.length ? 'on' : '') + '"></i>';
      return '<div class="zt-item" data-zt-open="' + c.id + '">'
        + '<div class="zt-num"><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b><i>版</i></div>'
        + '<div class="zt-mid">'
        + '<h3 class="zt-name">' + esc(c.name || '未名') + '</h3>'
        + '<div class="zt-meta">' + esc(t.name) + '｜v' + (c.ver || 1) + '｜' + segs.length + ' 板块</div>'
        + (first ? '<div class="zt-quote">' + esc(first) + '</div>' : '')
        + '<div class="zt-plan">' + dots + '<span>' + segs.length + '/8</span></div>'
        + '</div></div>';
    }).join('') : '<div class="zt-empty">还没有调。<br>写一句想要的调子，<b>铸</b>第一张 —— 模板在第二版里换。</div>';
    return '<div class="zt-kicker">本期要目</div>'
      + '<h2 class="zt-h1"><span class="dc">我</span>的调：一句形容，铸成一份协议</h2>'
      + '<p class="zt-deck">每份协议都能整份复制走；纸上点哪改哪，不用另开编辑页。</p>'
      + '<div class="zt-thick"></div>'
      + items
      + '<div class="zt-box"><div class="zt-lb">铸一份新调</div>'
      + '<div class="zt-row"><textarea class="zt-in" id="zt-new" rows="1" placeholder="一句想要的调子，越具体越好；写多长都行"></textarea>'
      + '<button class="zt-go" id="zt-cast">铸</button></div></div>'
      + '<div class="zt-foot">按「' + esc(curTpl().name) + '」出卡 · 铸造后可在纸上直接改 · 不满意就回来说个方向</div>';
  }

  function whyBox(c) {
    var list = (c.why || []);
    var inner = list.length
      ? '<div class="lb">这张调是怎么想出来的</div><ol>' + list.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ol>'
      : '<div class="lb">这张调没留思路</div><p>早先铸的卡没存思路。回下面「说方向重铸」随便给个方向重出一遍，就会带上它为什么这么定。</p>';
    return '<div class="zt-why" id="zt-whybox"' + (S.why ? '' : ' style="display:none"') + '>' + inner + '</div>';
  }

  function pageCard() {
    var c = card(), t = tplById(c.tpl || 't1'), raw = buildRaw(c);
    var body = c.rawHtml ? c.rawHtml : mdToHtml(raw);
    return '<div class="zt-bar"><div class="t">协议原稿 · ' + activeSegs(c).length + ' 板块</div>'
      + '<button class="act' + (S.why ? ' solid' : '') + '" id="zt-why">思路</button>'
      + '<button class="act" id="zt-copy">复制</button>'
      + '<button class="act solid" id="zt-edit">' + (S.editing ? '完成' : '改稿') + '</button></div>'
      + whyBox(c)
      + (S.tplTouched && c.tpl !== S.tpl ? '<div class="zt-swap">当前模板「' + esc(curTpl().name) + '」· 这张还是「' + esc(t.name) + '」<button id="zt-swap">按新模板重排</button></div>' : '')
      + '<article class="zt-sheet" id="zt-sheet"' + (S.editing ? ' contenteditable="true" spellcheck="false"' : '') + '>'
      + '<div class="zt-flag"><span>' + esc(t.name) + '</span><i></i><span>v' + (c.ver || 1) + '</span><i></i><span>铸调</span></div>'
      + body + '</article>'
      + '<div class="zt-foot"><b>可复制</b>整份 ' + raw.length + ' 字符 · ' + (hasGuard(c) ? '含生成前自检' : '无自检') + ' · ' + (S.editing ? '正在改稿，点「完成」保存' : '点「改稿」直接在纸上改') + '</div>'
      + (S.editing
        ? '<div class="zt-editbar"><div class="tip">直接在纸上改：删段、改禁词、换范例都行。</div><button id="zt-cancel">放弃</button><button class="solid" id="zt-save">保存 v' + ((c.ver || 1) + 1) + '</button></div>'
        : '<div class="zt-write"><div class="zt-lb">说方向重铸</div><div class="zt-row"><input id="zt-tweak" placeholder="更短句 / 去形容词 / 这几条再收紧"><button class="send" id="zt-recast">重铸</button></div><div class="hint">重铸是整份重出；只想改一两处，用上面的「改稿」。</div></div>');
  }

  function pageTpl() {
    var list = TPL.map(function (t) {
      var on = S.tpl === t.id;
      var segs = t.custom ? (S.customSegs || []) : t.segs;
      var outline = segs.map(function (k) { return '<span' + (ORDER.indexOf(k) >= 0 ? '' : '') + '>' + esc(segTitle(k)) + '</span>'; }).join('');
      if (!t.custom && t.guard) outline += '<span class="hot">生成前自检</span>';
      if (!t.custom && t.call) outline += '<span class="hot">调用语法</span>';
      return '<div class="zt-tpl' + (on ? ' on' : '') + '" data-zt-tpl="' + t.id + '">'
        + '<div class="th"><span class="mark">' + (on ? '✓' : '') + '</span><b>' + esc(t.name) + '</b><span>' + esc(t.n) + ' · ' + segs.length + ' 板块</span></div>'
        + '<div class="d">' + esc(t.d) + '</div>'
        + '<div class="zt-outline">' + outline + '</div>'
        + (t.custom ? customBox() : '')
        + '</div>';
    }).join('');
    return '<div class="zt-kicker">版面设置</div>'
      + '<h2 class="zt-h1">换模板，就是换这份协议的栏目结构</h2>'
      + '<p class="zt-deck">已铸好的调不会自己变，回第一版点「重排」即可按新结构重出。</p>'
      + '<div class="zt-thick"></div>'
      + list;
  }
  function customBox() {
    var segs = S.customSegs || [];
    var parsed = segs.length ? segs.map(function (k) { return '<span>' + esc(segTitle(k)) + '</span>'; }).join('') : '<span>还没认到板块</span>';
    return '<div class="zt-custom">'
      + '<div class="lb">整份模板·粘进来自动分栏<button id="zt-read">读文件</button></div>'
      + '<textarea id="zt-raw" placeholder="把整份模板粘在这里。以 ## / 一、二、 / 1. 开头的行会被认成板块。">' + esc(S.customRaw || '') + '</textarea>'
      + '<div class="parsed">' + parsed + '</div>'
      + '<input type="file" id="zt-file" accept=".txt,.md,text/plain,text/markdown" style="display:none">'
      + '</div>';
  }

  function probeCol2(item, label, now) {
    return '<div class="zt-col' + (now ? ' now' : '') + '">'
      + '<div class="ct"><b>' + esc(label) + '</b><em>v' + (item.ver || 1) + '</em></div>'
      + '<div class="tx">' + esc(String(item.text || '')).replace(/\n+/g, '<br>') + '</div></div>';
  }

  function pageProbe() {
    var cur = card();
    var head = '<div class="zt-kicker">同题对照</div>';
    if (!cur) return head + '<div class="zt-empty">先去第一版铸一张调，再回来写。</div>';
    var hist = (S.probes && S.probes[cur.id]) || [];
    var wbox = '<div class="zt-write"><div class="zt-lb">用「' + esc(cur.name) + '」写一遍</div>'
      + '<div class="zt-row"><input id="zt-probe-in" placeholder="给个题目，比如：雨夜，便利店门口"><button class="send" id="zt-probe-go">试笔</button></div>'
      + '<div class="hint">' + (hist.length ? '这一次写出来，会和上一版左右对照。' : '第一遍没有对照，写完再写一遍就能比。') + '</div></div>';
    if (!hist.length) {
      return head + '<div class="zt-empty">还没写过。<br>给个题目，用这张调写一段；写第二遍时，左边就是上一版。</div>' + wbox;
    }
    var now = hist[0], prev = hist[1];
    var body = '<div class="zt-probehead"><div class="zt-lb">本期题目</div><div class="q">' + esc(now.q || '') + '</div></div>';
    body += prev
      ? '<div class="zt-cols">' + probeCol2(prev, '上一版', false) + probeCol2(now, '这一版', true) + '</div>'
      : '<div class="zt-cols">' + probeCol2(now, '这一版', true) + '</div>';
    body += '<div class="zt-note">' + (prev ? '同一题目、同一模型，差别只在协议：左边是上一次写的，右边是这一次。' : '这是第一遍。改完协议再写一次，就会和它左右对照。') + '</div>';
    return head + body + wbox;
  }

  function pageDemo() {
    var head = '<div class="zt-kicker">整篇示例</div>';
    if (!cards.length) return head + '<div class="zt-empty">先去第一版铸一张调，再回来写整篇。</div>';
    if (!cardById(S.demoCard)) S.demoCard = S.cardId || cards[0].id;
    var cur = cardById(S.demoCard) || cards[0];
    var picks = '<div class="zt-picks">' + cards.map(function (c) {
      return '<button data-zt-pick="' + c.id + '" class="' + (c.id === cur.id ? 'on' : '') + '">' + esc(c.name || '未名') + '</button>';
    }).join('') + '</div>';
    var one = (S.demos && S.demos[cur.id]) || null;
    var article = '';
    if (one) {
      article = '<article class="zt-sheet zt-article" id="zt-demo-sheet"><div class="zt-flag"><span>' + esc(cur.name) + '</span><i></i><span>v' + (cur.ver || 1) + '</span><i></i><span>' + esc(one.q || '') + '</span></div>'
        + '<h1 class="at-h">' + esc(one.q || '') + '</h1>'
        + '<div class="at-body">' + esc(String(one.text || '')).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</div></article>'
        + '<div class="zt-foot"><b>整篇</b>' + String(one.text || '').length + ' 字 · 用的是「' + esc(cur.name) + '」v' + (cur.ver || 1) + ' · <button class="dt-copy" id="zt-demo-copy">复制全文</button></div>';
    }
    return head
      + '<h2 class="zt-h1">拿一张调，写一整篇</h2>'
      + '<p class="zt-deck">和第三版不同：这里是完整文章，可以随时换调，也可以换题材——同一张调能写任何事，只是用它的方式写。</p>'
      + '<div class="zt-thick"></div>'
      + '<div class="zt-lb">这篇用哪张调</div>' + picks
      + '<div class="zt-write"><div class="zt-lb">题材 / 场景</div>'
      + '<div class="zt-row"><input id="zt-demo-in" placeholder="写什么事都行，反差越大越能看出调子，比如：告白成功那天"><button class="send" id="zt-demo-go">写一篇</button></div>'
      + '<div class="hint">整篇一次出完，长一点；写完可复制，也能换张调再写同一题材比着看。</div></div>'
      + article;
  }

  async function doDemo() {
    var inp = document.getElementById('zt-demo-in');
    var q = inp && inp.value.trim();
    if (!q) { toast('给个题材或场景'); return; }
    var c = cardById(S.demoCard) || card();
    if (!c) { toast('先铸一张调'); return; }
    if (S.busy) return;
    S.busy = true; mask(true, '正在写整篇');
    try {
      var sys = buildRaw(c) + '\n\n只输出正文：不要标题、不要解释、不要分点提纲、不要在文末总结或抒情收尾。按这套文字，把这个题材写成完整的一篇。';
      var txt = await ztAI(sys, '题材 / 场景：' + q + '\n同一张调可以写任何题材，包括跟它气质差很远的那种——用它的方式写。', 4000);
      var clean = String(txt || '').replace(/^#.*$/gm, '').trim();
      if (!clean) throw new Error('模型没出内容');
      S.demos = S.demos || {};
      S.demos[c.id] = { q: q, text: clean, name: c.name, ver: c.ver || 1, at: Date.now() };
      save(); mask(false); render(); toast('写好了');
    } catch (e) {
      mask(false);
      if (e && e.code === 'NO_API') showAPI(); else toast('写失败：' + ((e && e.message) || e));
    } finally { S.busy = false; }
  }

  function render() {
    var root = document.getElementById('zt-screen');
    if (!root) return;
    if (S.page === 'card' && !card()) { S.page = 'list'; S.tab = 'list'; }
    var body = S.page === 'card' ? pageCard() : (S.tab === 'tpl' ? pageTpl() : (S.tab === 'probe' ? pageProbe() : (S.tab === 'demo' ? pageDemo() : pageList())));
    root.innerHTML = shell(body);
    bind();
  }
  window.renderZtApp = function () { load(); S.page = 'list'; render(); };

  function bind() {
    var root = document.getElementById('zt-screen');
    if (!root) return;
    var back = root.querySelector('#zt-back');
    if (back) back.onclick = function () {
      if (S.page === 'card') { S.page = 'list'; S.tab = 'list'; S.editing = false; render(); }
      else { try { if (typeof switchScreen === 'function') switchScreen('home-screen'); } catch (e) {} }
    };
    root.querySelectorAll('[data-zt-tab]').forEach(function (el) {
      el.onclick = function () { S.tab = el.dataset.ztTab; S.page = 'list'; S.editing = false; render(); };
    });
    root.querySelectorAll('[data-zt-open]').forEach(function (el) {
      el.onclick = function () { S.cardId = el.dataset.ztOpen; S.page = 'card'; S.editing = false; save(); render(); };
    });

    var nt = root.querySelector('#zt-new');
    if (nt) {
      nt.oninput = function () { nt.style.height = 'auto'; nt.style.height = Math.min(nt.scrollHeight, 92) + 'px'; };
      nt.onkeydown = function (e) { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); doCast(); } };
    }
    var cast = root.querySelector('#zt-cast'); if (cast) cast.onclick = doCast;

    var wy = root.querySelector('#zt-why');
    if (wy) wy.onclick = function () { S.why = !S.why; render(); };
    var cp = root.querySelector('#zt-copy'); if (cp) cp.onclick = function () { doCopy(); };
    var ed = root.querySelector('#zt-edit');
    if (ed) ed.onclick = function () {
      var sheet = document.getElementById('zt-sheet');
      if (S.editing && sheet) {
        var c = card(); if (!c) return;
        c.rawHtml = sheet.innerHTML; c.rawOverride = sheet.innerText; c.ver = (c.ver || 1) + 1;
        S.editing = false; save(); render(); toast('已保存 · v' + c.ver);
      } else { S.editing = true; render(); }
    };
    var cancel = root.querySelector('#zt-cancel'); if (cancel) cancel.onclick = function () { S.editing = false; render(); };
    var sv = root.querySelector('#zt-save');
    if (sv) sv.onclick = function () {
      var sheet = document.getElementById('zt-sheet'); if (!sheet) return;
      var c = card(); if (!c) return;
      c.rawHtml = sheet.innerHTML; c.rawOverride = sheet.innerText; c.ver = (c.ver || 1) + 1;
      S.editing = false; save(); render(); toast('已保存 · v' + c.ver);
    };
    var sw = root.querySelector('#zt-swap');
    if (sw) sw.onclick = function () {
      var c = card(); if (!c) return;
      c.tpl = S.tpl; c.ver = (c.ver || 1) + 1; c.rawOverride = null; c.rawHtml = null;
      save(); render(); toast('已按「' + curTpl().name + '」重排 · v' + c.ver);
    };
    var rc = root.querySelector('#zt-recast'); if (rc) rc.onclick = doRecast;

    root.querySelectorAll('[data-zt-tpl]').forEach(function (el) {
      el.onclick = function (e) {
        if (e.target.closest('.zt-custom')) return;
        S.tpl = el.dataset.ztTpl; S.tplTouched = true; save(); render();
      };
    });
    var ta = root.querySelector('#zt-raw');
    if (ta) {
      ta.oninput = function () { S.customRaw = ta.value; applyCustom(S.customRaw); };
      ta.onblur = function () { S.customRaw = ta.value; applyCustom(S.customRaw); save(); };
    }
    var rd = root.querySelector('#zt-read'), fi = root.querySelector('#zt-file');
    if (rd && fi) {
      rd.onclick = function () { fi.click(); };
      fi.onchange = function () {
        var f = fi.files && fi.files[0]; if (!f) return;
        var r = new FileReader();
        r.onload = function () {
          S.customRaw = String(r.result || ''); applyCustom(S.customRaw); S.tpl = 't4'; save(); render();
          toast('已读入，认到 ' + (S.customSegs || []).length + ' 个板块');
        };
        r.readAsText(f);
      };
    }
    var pg = root.querySelector('#zt-probe-go'); if (pg) pg.onclick = doProbe;
    root.querySelectorAll('[data-zt-pick]').forEach(function (el) {
      el.onclick = function () { S.demoCard = el.dataset.ztPick; render(); };
    });
    var dg = root.querySelector('#zt-demo-go'); if (dg) dg.onclick = doDemo;
    var dc = root.querySelector('#zt-demo-copy');
    if (dc) dc.onclick = function () {
      var c = cardById(S.demoCard) || card();
      var one = c && S.demos && S.demos[c.id];
      if (one) copyText(one.text);
    };
  }

  function applyCustom(txt) {
    var p = parseSegs(txt);
    var order = p.order, blocks = p.blocks;
    S.customSegs = order;
    S.customBlocks = {};
    blocks.forEach(function (b) { if (b.key) S.customBlocks[b.key] = b.body; });
    S.tpl = 't4'; S.tplTouched = true;
  }

  /* ---------- 动作 ---------- */
  function showAPI() {
    toast('还没配 API，先去「设置 → API」里填接口');
    setTimeout(function () { try { switchScreen('api-settings-screen'); } catch (e) {} }, 700);
  }

  async function doCast() {
    var inp = document.getElementById('zt-new');
    var desc = inp && inp.value.trim();
    if (!desc) { toast('先写一句想要什么调子'); return; }
    var t = curTpl();
    if (t.custom && !(S.customSegs && S.customSegs.length)) { toast('先把整份模板粘到第二版里'); return; }
    if (S.busy) return;
    S.busy = true; mask(true, '正在铸');
    try {
      var txt = await ztAI(SYS_CAST, castUserPrompt(desc, t, null), 3600);
      var obj = pickJson(txt);
      if (!obj) throw new Error('模型没按 JSON 回，稍后再试一次');
      var nc = { id: 'c' + Date.now(), name: (obj.name || desc).slice(0, 24), tpl: S.tpl, ver: 1, segs: Object.assign({}, JSON.parse(JSON.stringify(SKEL))) };
      if (t.custom) nc.segs.cust = Object.assign({}, S.customBlocks || {});
      fillCard(nc, obj);
      if (t.custom) { (S.customSegs || []).forEach(function (k) { if (k.indexOf('x:') === 0 && !(nc.segs.cust || {})[k.slice(2)]) nc.segs.cust[k.slice(2)] = (S.customBlocks || {})[k] || ''; }); }
      cards.unshift(nc); S.cardId = nc.id; S.page = 'card'; S.tab = 'list'; S.editing = false;
      save(); mask(false); render();
      toast('已铸出，按「' + t.name + '」');
    } catch (e) {
      mask(false);
      if (e && e.code === 'NO_API') { showAPI(); }
      else toast('铸造失败：' + ((e && e.message) || e));
    } finally { S.busy = false; }
  }

  async function doRecast() {
    var inp = document.getElementById('zt-tweak');
    var dir = inp && inp.value.trim();
    if (!dir) { toast('说个方向：更短句 / 去形容词 / 再收紧'); return; }
    if (S.busy) return;
    var c = card(); if (!c) { toast('先铸一张调'); return; }
    S.busy = true; mask(true, '正在重铸');
    try {
      var txt = await ztAI(SYS_CAST, '改动方向：' + dir + '\n\n' + castUserPrompt(c.name, tplById(c.tpl || 't1'), c), 3800);
      var obj = pickJson(txt);
      if (!obj) throw new Error('模型没按 JSON 回，稍后再试');
      fillCard(c, obj);
      c.rawOverride = null; c.rawHtml = null; c.ver = (c.ver || 1) + 1;
      save(); mask(false); render(); toast('已按方向重铸 · v' + c.ver);
    } catch (e) {
      mask(false);
      if (e && e.code === 'NO_API') showAPI(); else toast('重铸失败：' + ((e && e.message) || e));
    } finally { S.busy = false; }
  }

  async function doProbe() {
    var inp = document.getElementById('zt-probe-in');
    var q = inp && inp.value.trim();
    if (!q) { toast('先给个题目'); return; }
    if (S.busy) return;
    var c = card(); if (!c) { toast('先铸一张调'); return; }
    S.busy = true; mask(true, '正在试笔');
    try {
      var sys = buildRaw(c) + '\n\n只输出正文，不要标题、不要解释、不要分点，按上面的协议写。';
      var txt = await ztAI(sys, q, 1200);
      var clean = String(txt || '').replace(/^#.*$/gm, '').trim();
      var arr = (S.probes && S.probes[c.id]) || [];
      arr.unshift({ q: q, text: clean, name: c.name, ver: c.ver || 1 });
      if (arr.length > 4) arr = arr.slice(0, 4);
      S.probes[c.id] = arr;
      save(); mask(false); render(); toast('写完了');
    } catch (e) {
      mask(false);
      if (e && e.code === 'NO_API') showAPI(); else toast('试笔失败：' + ((e && e.message) || e));
    } finally { S.busy = false; }
  }

  function copyText(raw, okTxt) {
    var done = function () { toast(okTxt || '已复制'); };
    var fail = function () {
      try {
        var ta = document.createElement('textarea'); ta.value = raw; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done();
      } catch (e) { toast('复制失败，长按正文手动选'); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(raw).then(done, fail);
    else fail();
  }
  function doCopy() {
    var c = card(); if (!c) return;
    copyText(buildRaw(c), '整份已复制');
  }

  load();
})();
