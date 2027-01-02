/* ===== 线下预设包 · 404 版 v1 ===== */
(function () {
  'use strict';
  if (window.__mxgOffPacksReady) return;
  window.__mxgOffPacksReady = true;

  function D() { return window.db || null; }
  function save() {
    try {
      if (typeof window.__mxgSaveLocal === 'function') { window.__mxgSaveLocal(); return; }
      if (typeof saveData === 'function') saveData();
    } catch (e) { }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function uid(p) { return (p || 'op') + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }

  function packs() {
    var d = D(); if (!d) return [];
    if (!Array.isArray(d.offlinePackPresets)) d.offlinePackPresets = [];
    return d.offlinePackPresets;
  }
  function getPack(id) { return packs().filter(function (p) { return p.id === id; })[0] || null; }

  /* 旧预设（db.offlinePresets: name + content）一次性迁成包 */
  function migrate() {
    var d = D(); if (!d) return;
    if (d.offlinePackMigrated) return;
    var old = Array.isArray(d.offlinePresets) ? d.offlinePresets : [];
    if (old.length) {
      old.forEach(function (p) {
        if (!p || !p.content) return;
        var on = p.enabled !== void 0 ? p.enabled : ((d.offlineGlobal || {}).activePresetId === p.id);
        packs().push({
          id: uid('pk'), name: p.name || '旧预设', on: !!on,
          entries: [{ id: uid('en'), title: '预设内容', type: 'text', on: true, body: String(p.content), match: '', repl: '', scope: 'out' }]
        });
      });
    }
    d.offlinePackMigrated = true;
    save();
  }

  /* ---------- 提示词 / 输出 ---------- */
  function applyRe(list, where, text) {
    var t = String(text == null ? '' : text);
    list.forEach(function (e) {
      if (!e.match) return;
      try { t = t.replace(new RegExp(e.match, e.flags || 'gu'), e.repl || ''); } catch (err) { }
    });
    return t;
  }
  window.mxgOffPackText = function () {
    var blocks = [], reIn = [];
    packs().forEach(function (p) {
      if (p.on === false) return;
      (p.entries || []).forEach(function (e) {
        if (!e || e.on === false) return;
        if (e.type === 'regex') { if ((e.scope || 'out') === 'in') reIn.push(e); return; }
        var b = String(e.body || '').trim();
        if (!b) return;
        blocks.push('· ' + (e.title || '未命名') + '：\n' + b);
      });
    });
    if (!blocks.length && !reIn.length) return '';
    var t = blocks.join('\n\n');
    return applyRe(reIn, 'in', t);
  };
  window.mxgOffPackOut = function (text) {
    var reOut = [];
    packs().forEach(function (p) {
      if (p.on === false) return;
      (p.entries || []).forEach(function (e) {
        if (e && e.on !== false && e.type === 'regex' && (e.scope || 'out') === 'out') reOut.push(e);
      });
    });
    if (!reOut.length) return text;
    return applyRe(reOut, 'out', text);
  };

  /* ---------- 样式 ---------- */
  var CSS = ''
    + '#offline-preset-screen{background:#fff}'
    + '#offline-preset-screen .opp-hd{flex:none;min-height:56px;padding:max(env(safe-area-inset-top),10px) 16px 8px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #ececec;background:#fff}'
    + '#offline-preset-screen .opp-back{width:calc(var(--app-fs,1)*26px);height:calc(var(--app-fs,1)*26px);padding:0;border:0;background:none;font-size:calc(var(--app-fs,1)*22px);line-height:1;color:#111;display:flex;align-items:center}'
    + '#offline-preset-screen .opp-ttl{flex:1;min-width:0;font-family:Georgia,"Songti SC","Noto Serif SC",serif;font-size:calc(var(--app-fs,1)*14px);font-weight:500;letter-spacing:.22em;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#offline-preset-screen .opp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;background-color:#fff;background-image:radial-gradient(rgba(0,0,0,.055) 1px,transparent 1.2px);background-size:16px 16px}'
    + '#offline-preset-screen .opp-wrap{padding:16px 16px 150px}'
    + '#offline-preset-screen .opp-clock{font-family:Georgia,"Times New Roman",serif;font-size:calc(var(--app-fs,1)*34px);line-height:1;letter-spacing:-.02em;color:#111}'
    + '#offline-preset-screen .opp-meta{display:flex;flex-direction:column;align-items:flex-end;gap:2px;font-size:calc(var(--app-fs,1)*8px);line-height:1.4;color:#8c8c8c;letter-spacing:.12em}'
    + '#offline-preset-screen .opp-hrow{display:flex;justify-content:space-between;align-items:flex-start}'
    + '#offline-preset-screen .opp-kick{display:flex;align-items:center;gap:10px;margin-top:14px;min-height:24px}'
    + '#offline-preset-screen .opp-label{display:inline-flex;align-items:center;height:23px;padding:0 9px;border:1px solid #111;border-radius:999px;background:#fff;font-size:calc(var(--app-fs,1)*8px);letter-spacing:.2em;color:#111;white-space:nowrap}'
    + '#offline-preset-screen .opp-script{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:calc(var(--app-fs,1)*14px);color:#111;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#offline-preset-screen .opp-note{margin-left:auto;font-size:calc(var(--app-fs,1)*8.5px);color:#8a8a8a;letter-spacing:.08em;white-space:nowrap}'
    + '#offline-preset-screen .opp-rule{height:1px;background:#111;opacity:.28;flex:1}'
    + '#offline-preset-screen .opp-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:13px 14px;border:1px solid #111;border-radius:18px;background:#fff;margin-top:10px;cursor:pointer}'
    + '#offline-preset-screen .opp-row:active{background:#f7f7f7}'
    + '#offline-preset-screen .opp-row.off{border-color:#dbdbdb}'
    + '#offline-preset-screen .opp-badge{flex:none;width:calc(var(--app-fs,1)*34px);height:calc(var(--app-fs,1)*34px);border:1px solid #111;border-radius:10px;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:calc(var(--app-fs,1)*13px)}'
    + '#offline-preset-screen .opp-row.off .opp-badge{border-color:#d2d2d2;color:#b0b0b2}'
    + '#offline-preset-screen .opp-pmid{flex:1;min-width:0}'
    + '#offline-preset-screen .opp-pname{display:block;font-size:calc(var(--app-fs,1)*14.5px);font-weight:600;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#offline-preset-screen .opp-row.off .opp-pname{color:#a9a9ab}'
    + '#offline-preset-screen .opp-pmeta{display:block;margin-top:3px;font-size:calc(var(--app-fs,1)*8px);letter-spacing:.12em;color:#8c8c8c;text-transform:uppercase}'
    + '#offline-preset-screen .opp-arw{flex:none;font-family:Georgia,serif;font-size:calc(var(--app-fs,1)*18px);color:#111;opacity:.5}'
    + '#offline-preset-screen .opp-sw{position:relative;flex:none;width:calc(var(--app-fs,1)*46px);height:calc(var(--app-fs,1)*28px);border-radius:999px;background:#e3e3e8;border:0;padding:0;cursor:pointer;transition:background .18s}'
    + '#offline-preset-screen .opp-sw::after{content:"";position:absolute;top:2px;left:2px;width:calc(var(--app-fs,1)*24px);height:calc(var(--app-fs,1)*24px);border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.22);transition:left .18s}'
    + '#offline-preset-screen .opp-sw.on{background:#111}'
    + '#offline-preset-screen .opp-sw.on::after{left:calc(var(--app-fs,1)*20px)}'
    + '#offline-preset-screen .opp-namein{display:block;width:100%;border:0;border-bottom:1px solid transparent;background:transparent;padding:0 0 3px;font-family:Georgia,"Songti SC",serif;font-size:calc(var(--app-fs,1)*24px);font-weight:500;color:#111;outline:none}'
    + '#offline-preset-screen .opp-namein:focus{border-bottom-color:#111}'
    + '#offline-preset-screen .opp-dsub{margin-top:7px;display:flex;align-items:center;gap:8px;font-size:calc(var(--app-fs,1)*8px);letter-spacing:.12em;color:#8c8c8c;text-transform:uppercase}'
    + '#offline-preset-screen .opp-en{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid #e7e7e7;border-radius:16px;background:#fff;margin-top:9px;cursor:pointer}'
    + '#offline-preset-screen .opp-en.off{background:#fafafa;border-color:#efefef}'
    + '#offline-preset-screen .opp-emid{flex:1;min-width:0}'
    + '#offline-preset-screen .opp-l1{display:flex;align-items:center;gap:7px}'
    + '#offline-preset-screen .opp-tag{flex:none;font-size:calc(var(--app-fs,1)*7.5px);letter-spacing:.06em;padding:2px 5px;border:1px solid #111;color:#111;border-radius:3px}'
    + '#offline-preset-screen .opp-tag.r{background:#111;color:#fff}'
    + '#offline-preset-screen .opp-tag.h{border-style:dashed}'
    + '#offline-preset-screen .opp-et{font-size:calc(var(--app-fs,1)*12.5px);font-weight:600;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#offline-preset-screen .opp-en.off .opp-et{color:#a9a9ab}'
    + '#offline-preset-screen .opp-ep{margin-top:5px;font-size:calc(var(--app-fs,1)*10.5px);line-height:1.55;color:#7a7a7c;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}'
    + '#offline-preset-screen .opp-card{border:1px solid #111;border-radius:16px;background:#fff;padding:14px 15px;margin-bottom:12px}'
    + '#offline-preset-screen .opp-f{margin-bottom:14px}'
    + '#offline-preset-screen .opp-f:last-child{margin-bottom:0}'
    + '#offline-preset-screen .opp-f label{display:flex;justify-content:space-between;align-items:center;font-size:calc(var(--app-fs,1)*7.5px);letter-spacing:.2em;color:#8c8c8c;text-transform:uppercase;margin-bottom:7px}'
    + '#offline-preset-screen .opp-fin{width:100%;border:0;border-bottom:1px solid #dcdcdc;background:transparent;padding:0 0 6px;font-family:inherit;font-size:calc(var(--app-fs,1)*13px);color:#111;outline:none}'
    + '#offline-preset-screen .opp-fin:focus{border-bottom-color:#111}'
    + '#offline-preset-screen .opp-farea{width:100%;min-height:110px;border:1px dashed #111;border-radius:10px;background:#fff;padding:10px;font-family:inherit;font-size:calc(var(--app-fs,1)*13px);line-height:1.7;color:#111;outline:none;resize:vertical}'
    + '#offline-preset-screen .opp-seg{display:flex;gap:8px}'
    + '#offline-preset-screen .opp-seg button{flex:1;height:34px;border:1px solid #111;border-radius:999px;background:#fff;color:#111;font-size:calc(var(--app-fs,1)*10px);letter-spacing:.1em;cursor:pointer;font-family:inherit}'
    + '#offline-preset-screen .opp-seg button.on{background:#111;color:#fff}'
    + '#offline-preset-screen .opp-hint{font-size:calc(var(--app-fs,1)*9px);line-height:1.7;color:#8c8c8c;padding:2px 2px 0}'
    + '#offline-preset-screen .opp-bottom{flex:none;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #ececec;display:flex;flex-direction:column;gap:8px}'
    + '#offline-preset-screen .opp-cta{width:100%;height:44px;border:1px solid #111;border-radius:999px;background:#111;color:#fff;font-size:calc(var(--app-fs,1)*11px);letter-spacing:.2em;font-weight:500;cursor:pointer;font-family:inherit}'
    + '#offline-preset-screen .opp-cta:active{background:#fff;color:#111}'
    + '#offline-preset-screen .opp-duo{display:flex;gap:8px}'
    + '#offline-preset-screen .opp-duo .opp-cta{flex:1}'
    + '#offline-preset-screen .opp-ghost{background:#fff;color:#111}'
    + '#offline-preset-screen .opp-io{margin:16px}'
    + '#offline-preset-screen .opp-iota{width:100%;min-height:170px;border:1px dashed #111;border-radius:12px;padding:10px;font-family:ui-monospace,Menlo,monospace;font-size:calc(var(--app-fs,1)*10.5px);line-height:1.65;outline:none;resize:vertical;word-break:break-all}'
    + '.opp-toast{position:fixed;left:50%;bottom:88px;transform:translate(-50%,10px);background:#111;color:#fff;font-size:calc(var(--app-fs,1)*11px);padding:8px 14px;opacity:0;pointer-events:none;transition:.2s;z-index:9999;white-space:nowrap;max-width:86%}'
    + '.opp-toast.on{opacity:1;transform:translate(-50%,0)}';

  var st = document.createElement('style'); st.id = 'opp-style'; st.textContent = CSS;
  document.head.appendChild(st);

  /* ---------- 状态 ---------- */
  var view = { name: 'list', packId: null, entryId: null, type: 'text', scope: 'out' };

  function screenEl() { return document.getElementById('offline-preset-screen'); }

  function countOn(p) { return (p.entries || []).filter(function (e) { return e.on !== false; }).length; }
  function totalOn() {
    return packs().filter(function (p) { return p.on !== false; })
      .reduce(function (n, p) { return n + countOn(p); }, 0);
  }

  function header(title, swAct, swOn) {
    return '<div class="opp-hd"><button class="opp-back" data-opp="back">‹</button>'
      + '<div class="opp-ttl">' + esc(title) + '</div>'
      + (swAct ? '<button class="opp-sw' + (swOn ? ' on' : '') + '" data-opp="' + swAct + '"></button>' : '')
      + '</div>';
  }

  /* ---------- 列表 ---------- */
  function renderList() {
    var rows = packs().map(function (p) {
      var t = (p.entries || []).length, on = countOn(p);
      return '<button class="opp-row' + (p.on === false ? ' off' : '') + '" data-opp="open" data-id="' + p.id + '">'
        + '<span class="opp-badge">' + t + '</span>'
        + '<span class="opp-pmid"><span class="opp-pname">' + esc(p.name || '未命名') + '</span>'
        + '<span class="opp-pmeta">' + on + ' / ' + t + ' on</span></span>'
        + '<span class="opp-sw' + (p.on === false ? '' : ' on') + '" data-opp="packon" data-id="' + p.id + '"></span>'
        + '<span class="opp-arw">›</span></button>';
    }).join('');
    var n = packs().length;
    return header('预设', null, false)
      + '<div class="opp-body"><div class="opp-wrap">'
      + '<div class="opp-hrow"><div class="opp-clock">' + (n < 10 ? '0' + n : n) + '</div>'
      + '<div class="opp-meta"><span>OFFLINE ONLY</span><span>仅线下生效</span></div></div>'
      + '<div class="opp-kick"><span class="opp-label">PRESET</span><span class="opp-script">how it should read.</span>'
      + '<span class="opp-note">' + n + ' 包 · ' + totalOn() + ' 条开</span></div>'
      + (rows || '<p class="opp-hint" style="margin-top:16px">还没有预设包，点下面的「新建预设包」。</p>')
      + '<p class="opp-hint" style="margin-top:14px">包的总开关关掉就整包不读；包里的条目可以一条条关。只影响线下，线上聊天不读这些。</p>'
      + '</div></div>'
      + '<div class="opp-bottom">'
      + '<button class="opp-cta" data-opp="newpack">＋ 新建预设包</button>'
      + '<div class="opp-duo"><button class="opp-cta opp-ghost" data-opp="io" data-mode="import">导入</button>'
      + '<button class="opp-cta opp-ghost" data-opp="io" data-mode="export">导出全部</button></div>'
      + '</div>';
  }

  /* ---------- 包详情 ---------- */
  function renderPack() {
    var p = getPack(view.packId);
    if (!p) { view.name = 'list'; return renderList(); }
    var ens = (p.entries || []).map(function (e, i) {
      var tag = e.type === 'regex' ? 'REGEX' : (e.type === 'html' ? 'HTML' : 'TEXT');
      var cls = e.type === 'regex' ? ' r' : (e.type === 'html' ? ' h' : '');
      var prev = e.type === 'regex' ? ('匹配 ' + (e.match || '') + ' → ' + (e.repl || '空')) : String(e.body || '');
      return '<div class="opp-en' + (e.on === false ? ' off' : '') + '" data-opp="open-en" data-id="' + e.id + '">'
        + '<div class="opp-emid"><div class="opp-l1"><span class="opp-tag' + cls + '">' + tag + '</span>'
        + '<span class="opp-et">' + esc(e.title || '未命名') + '</span></div>'
        + '<div class="opp-ep">' + esc(prev) + '</div></div>'
        + '<button class="opp-sw' + (e.on === false ? '' : ' on') + '" data-opp="enon" data-id="' + e.id + '"></button></div>';
    }).join('');
    return header('预设包', 'packsw', p.on !== false)
      + '<div class="opp-body"><div class="opp-wrap" style="padding-bottom:130px">'
      + '<input class="opp-namein" id="oppName" maxlength="24" value="' + esc(p.name || '') + '" spellcheck="false">'
      + '<div class="opp-dsub"><span>' + countOn(p) + ' / ' + (p.entries || []).length + ' ON</span><span style="opacity:.4">/</span><span>只影响线下</span></div>'
      + '<div class="opp-kick" style="margin-top:18px"><span class="opp-label">ENTRIES</span><span class="opp-rule"></span>'
      + '<span class="opp-note">' + (p.entries || []).length + ' 条</span></div>'
      + (ens || '<p class="opp-hint" style="margin-top:12px">这个包还没有条目，点下面「＋ 条目」。</p>')
      + '<p class="opp-hint" style="margin-top:12px">点标题可以直接改名；条目只读开着的。</p>'
      + '</div></div>'
      + '<div class="opp-bottom"><div class="opp-duo">'
      + '<button class="opp-cta opp-ghost" style="flex:.8" data-opp="io" data-mode="exportone">导出</button>'
      + '<button class="opp-cta" style="flex:1.2" data-opp="newen">＋ 条目</button></div></div>';
  }

  /* ---------- 条目编辑 ---------- */
  function renderEntry() {
    var p = getPack(view.packId); if (!p) { view.name = 'list'; return renderList(); }
    var e = (p.entries || []).filter(function (x) { return x.id === view.entryId; })[0];
    if (!e) { view.name = 'pack'; return renderPack(); }
    var isRe = e.type === 'regex';
    return header('条目', 'ensw', e.on !== false)
      + '<div class="opp-body"><div class="opp-wrap" style="padding-bottom:130px">'
      + '<div class="opp-card">'
      + '<div class="opp-f"><label>名称 <span>NAME</span></label><input class="opp-fin" id="oppEnName" value="' + esc(e.title || '') + '" placeholder="给这条起个名字"></div>'
      + '<div class="opp-f"><label>类型 <span>TYPE</span></label><div class="opp-seg" id="oppType">'
      + '<button data-t="text"' + (e.type === 'text' || !e.type ? ' class="on"' : '') + '>纯文字</button>'
      + '<button data-t="regex"' + (isRe ? ' class="on"' : '') + '>正则</button>'
      + '<button data-t="html"' + (e.type === 'html' ? ' class="on"' : '') + '>HTML</button></div></div>'
      + '<div class="opp-f" id="oppFBody"' + (isRe ? ' style="display:none"' : '') + '><label>内容 <span>CONTENT</span></label>'
      + '<textarea class="opp-farea" id="oppEnBody" placeholder="不限字数。可以直接写世界观、语气、禁用词、句式要求，或者整段 HTML。">' + esc(e.body || '') + '</textarea></div>'
      + '</div>'
      + '<div class="opp-card" id="oppFRe"' + (isRe ? '' : ' style="display:none"') + '>'
      + '<div class="opp-f"><label>匹配 <span>REGEX</span></label><input class="opp-fin" id="oppEnMatch" value="' + esc(e.match || '') + '" placeholder="（笑）|（哭）"></div>'
      + '<div class="opp-f"><label>替换为 <span>REPLACE</span></label><input class="opp-fin" id="oppEnRepl" value="' + esc(e.repl || '') + '" placeholder="$1跟着笑了"></div>'
      + '<div class="opp-f"><label>作用位置 <span>SCOPE</span></label><div class="opp-seg" id="oppScope">'
      + '<button data-s="out"' + ((e.scope || 'out') === 'out' ? ' class="on"' : '') + '>AI 输出</button>'
      + '<button data-s="in"' + (e.scope === 'in' ? ' class="on"' : '') + '>发给 AI 的提示词</button></div></div>'
      + '</div>'
      + '<p class="opp-hint">正则会按 JS 语法执行，替换里可以用 $1。HTML 条目按原文进入提示词，不会被渲染。</p>'
      + '</div></div>'
      + '<div class="opp-bottom"><div class="opp-duo">'
      + '<button class="opp-cta opp-ghost" style="flex:.7" data-opp="delen">删除</button>'
      + '<button class="opp-cta" style="flex:1.3" data-opp="saveen">保存</button></div></div>';
  }

  /* ---------- 导入导出 ---------- */
  function renderIo() {
    return header('导入 / 导出', null, false)
      + '<div class="opp-body"><div class="opp-io">'
      + '<textarea class="opp-iota" id="oppIoText" spellcheck="false" placeholder="导出后这里是 JSON；导入时把 JSON 粘进来，或点「选文件」。"></textarea>'
      + '<div class="opp-duo" style="margin-top:10px">'
      + '<button class="opp-cta opp-ghost" data-opp="copy">复制</button>'
      + '<button class="opp-cta opp-ghost" data-opp="pickfile">选文件</button>'
      + '<button class="opp-cta" data-opp="doimport">导入</button></div>'
      + '<p class="opp-hint" style="margin-top:8px">整包导出：包名、条目、开关状态都在里面。导入是新增，不会覆盖已有的包。</p>'
      + '<input type="file" id="oppFile" accept=".json,application/json" style="display:none">'
      + '</div></div>';
  }

  var ioMode = 'import';

  function render() {
    var sc = screenEl(); if (!sc) return;
    var html = view.name === 'list' ? renderList()
      : view.name === 'pack' ? renderPack()
        : view.name === 'entry' ? renderEntry()
          : renderIo();
    sc.innerHTML = html;
    if (view.name === 'pack') {
      var inp = document.getElementById('oppName');
      if (inp) {
        inp.addEventListener('input', function () {
          var p = getPack(view.packId); if (!p) return;
          p.name = this.value.trim() || '未命名'; save();
        });
        inp.addEventListener('blur', function () {
          var p = getPack(view.packId); if (!p) return;
          if (!this.value.trim()) this.value = '未命名';
          p.name = this.value.trim(); save();
        });
        inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') this.blur(); });
      }
    }
    if (view.name === 'io') {
      var ta = document.getElementById('oppIoText');
      var f = document.getElementById('oppFile');
      if (f) f.onchange = function () {
        var file = this.files && this.files[0]; if (!file) return;
        var r = new FileReader();
        r.onload = function () { if (ta) { ta.value = String(r.result || ''); toast('已经读进来了，点导入'); } };
        r.readAsText(file); this.value = '';
      };
      if (view.packId && ioMode === 'exportone') {
        var p = getPack(view.packId);
        if (p && ta) ta.value = JSON.stringify(p, null, 2);
      } else if (ioMode === 'export') {
        if (ta) ta.value = JSON.stringify(packs(), null, 2);
      }
    }
  }

  function toast(t) {
    var el = document.querySelector('.opp-toast');
    if (!el) { el = document.createElement('div'); el.className = 'opp-toast'; document.body.appendChild(el); }
    el.textContent = t; el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 1600);
  }

  /* ---------- 交互 ---------- */
  function onClick(ev) {
    var t = ev.target.closest('[data-opp]');
    if (!t) return;
    var act = t.dataset.opp;
    if (act === 'back') {
      if (view.name === 'list') { if (typeof switchScreen === 'function') switchScreen('offline-home-screen'); return; }
      if (view.name === 'entry') { view.name = 'pack'; render(); return; }
      if (view.name === 'io') { view.name = view.packId ? 'pack' : 'list'; render(); return; }
      view.name = 'list'; view.packId = null; render(); return;
    }
    if (act === 'open') { view.packId = t.dataset.id; view.name = 'pack'; render(); return; }
    if (act === 'packon') {
      ev.stopPropagation();
      var p = getPack(t.dataset.id); if (!p) return;
      p.on = (p.on === false); save(); render(); return;
    }
    if (act === 'ensw') { t.classList.toggle('on'); return; }
    if (act === 'packsw') {
      var p2 = getPack(view.packId); if (!p2) return;
      p2.on = (p2.on === false); save(); render(); return;
    }
    if (act === 'open-en') {
      var eid = t.dataset.id;
      var sw = ev.target.closest('[data-opp="enon"]');
      if (sw) {
        ev.stopPropagation();
        var pk = getPack(view.packId);
        (pk.entries || []).forEach(function (x) { if (x.id === eid) x.on = (x.on === false); });
        save(); render(); return;
      }
      var _pk = getPack(view.packId);
      var _en = _pk && (_pk.entries || []).filter(function (x) { return x.id === eid; })[0];
      if (_en) { view.type = _en.type || 'text'; view.scope = _en.scope || 'out'; }
      view.entryId = eid; view.name = 'entry'; render(); return;
    }
    if (act === 'newpack') {
      var id = uid('pk');
      packs().push({ id: id, name: '新的预设包', on: true, entries: [] });
      save(); view.packId = id; view.name = 'pack'; render();
      setTimeout(function () { var i = document.getElementById('oppName'); if (i) { i.focus(); i.select(); } }, 220);
      return;
    }
    if (act === 'newen') {
      var pack = getPack(view.packId); if (!pack) return;
      var nid = uid('en');
      (pack.entries = pack.entries || []).push({ id: nid, title: '新条目', type: 'text', on: true, body: '', match: '', repl: '', scope: 'out' });
      save(); view.entryId = nid; view.name = 'entry'; render(); return;
    }
    if (act === 'saveen') {
      var pk2 = getPack(view.packId); if (!pk2) return;
      var en = (pk2.entries || []).filter(function (x) { return x.id === view.entryId; })[0]; if (!en) return;
      var nameEl = document.getElementById('oppEnName');
      var bodyEl = document.getElementById('oppEnBody');
      var mEl = document.getElementById('oppEnMatch');
      var rEl = document.getElementById('oppEnRepl');
      en.title = (nameEl && nameEl.value || '').trim() || '未命名';
      en.body = bodyEl ? bodyEl.value : (en.body || '');
      en.match = mEl ? mEl.value : (en.match || '');
      en.repl = rEl ? rEl.value : (en.repl || '');
      en.type = view.type; en.scope = view.scope;
      var swEl = document.querySelector('#offline-preset-screen .opp-hd .opp-sw');
      en.on = swEl ? swEl.classList.contains('on') : (en.on !== false);
      save(); view.name = 'pack'; render(); toast('条目已保存'); return;
    }
    if (act === 'delen') {
      var pk3 = getPack(view.packId); if (!pk3) return;
      pk3.entries = (pk3.entries || []).filter(function (x) { return x.id !== view.entryId; });
      save(); view.name = 'pack'; render(); toast('条目已删除'); return;
    }
    if (act === 'io') {
      ioMode = t.dataset.mode || 'import';
      var keep = view.packId;
      view.name = 'io';
      if (ioMode === 'export' || ioMode === 'import') view.packId = null; else view.packId = keep;
      render(); return;
    }
    if (act === 'copy') {
      var ta2 = document.getElementById('oppIoText');
      if (!ta2) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta2.value).then(function () { toast('已复制'); }, function () { ta2.select(); toast('长按手动复制'); });
      } else { ta2.select(); toast('长按上面的内容复制'); }
      return;
    }
    if (act === 'pickfile') { var fi = document.getElementById('oppFile'); if (fi) fi.click(); return; }
    if (act === 'doimport') {
      var raw = (document.getElementById('oppIoText') || {}).value || '';
      raw = raw.trim();
      if (!raw) { toast('先粘贴或选择 JSON'); return; }
      var obj; try { obj = JSON.parse(raw); } catch (e) { toast('JSON 解析不了'); return; }
      var list = Array.isArray(obj) ? obj : [obj];
      var cnt = 0;
      list.forEach(function (p) {
        if (!p || !p.name) return;
        packs().push({
          id: uid('pk'), name: String(p.name).slice(0, 40), on: p.on !== false,
          entries: (Array.isArray(p.entries) ? p.entries : []).map(function (x) {
            if (!x) return null;
            return {
              id: uid('en'), title: String(x.title || '未命名'),
              type: (x.type === 'regex' || x.type === 'html') ? x.type : 'text',
              on: x.on !== false, body: String(x.body || ''),
              match: String(x.match || ''), repl: String(x.repl || ''),
              scope: x.scope === 'in' ? 'in' : 'out', flags: String(x.flags || '')
            };
          }).filter(Boolean)
        });
        cnt++;
      });
      if (!cnt) { toast('里面没有能用的包'); return; }
      save(); view.name = 'list'; view.packId = null; render(); toast('导入了 ' + cnt + ' 个包');
      return;
    }
  }

  function onSeg(ev) {
    var t = ev.target.closest('.opp-seg button');
    if (!t) return;
    var seg = t.parentElement;
    [].forEach.call(seg.children, function (b) { b.classList.remove('on'); });
    t.classList.add('on');
    var pk = getPack(view.packId);
    var en = pk && (pk.entries || []).filter(function (x) { return x.id === view.entryId; })[0];
    if (seg.id === 'oppType') {
      view.type = t.dataset.t;
      var reCard = document.getElementById('oppFRe');
      var bodyCard = document.getElementById('oppFBody');
      if (reCard) reCard.style.display = (view.type === 'regex') ? '' : 'none';
      if (bodyCard) bodyCard.style.display = (view.type === 'regex') ? 'none' : '';
    }
    if (seg.id === 'oppScope') view.scope = t.dataset.s;
  }

  /* ---------- 初始化 ---------- */
  function boot() {
    var sc = screenEl(); if (!sc) return;
    if (!sc.__oppBound) {
      sc.addEventListener('click', function (ev) {
        if (ev.target.closest('.opp-seg')) { onSeg(ev); return; }
        onClick(ev);
      });
      sc.__oppBound = true;
    }
    migrate();
    // 在条目页初始化 type/scope
    if (view.name === 'entry') {
      var pk = getPack(view.packId);
      var en = pk && (pk.entries || []).filter(function (x) { return x.id === view.entryId; })[0];
      if (en) { view.type = en.type || 'text'; view.scope = en.scope || 'out'; }
    }
    render();
  }

  // 屏幕激活时刷新
  function watch() {
    var sc = screenEl(); if (!sc) { setTimeout(watch, 300); return; }
    var last = false;
    setInterval(function () {
      var on = sc.classList.contains('active');
      if (on && !last) { view.name = 'list'; view.packId = null; boot(); }
      last = on;
    }, 220);
  }

  // 覆盖旧渲染函数，避免旧列表把新页面顶掉
  window.renderOfflinePresets = function () { boot(); };

  function start() {
    if (!D()) { setTimeout(start, 200); return; }
    try { migrate(); } catch (e) { }
    watch();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();