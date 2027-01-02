/* ===== 预设包（线上/线下通用，左侧滑抽屉） v1 ===== */
(function () {
  'use strict';
  if (window.__mxgPacksReady) return;
  window.__mxgPacksReady = true;

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function D() { return window.db || null; }
  function save() {
    try {
      if (typeof window.__mxgSaveLocal === 'function') { window.__mxgSaveLocal(); return; }
      if (typeof saveData === 'function') saveData();
    } catch (e) { }
  }
  function uid(p) { return (p || 'pk') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function packs() {
    var d = D(); if (!d) return [];
    if (!Array.isArray(d.presetPacks)) d.presetPacks = [];
    return d.presetPacks;
  }
  function mounts() {
    var d = D(); if (!d) return {};
    if (!d.packMounts || typeof d.packMounts !== 'object') d.packMounts = {};
    return d.packMounts;
  }
  function getPack(id) { return packs().filter(function (p) { return p.id === id; })[0] || null; }
  function mountOn(cid, pid) { var m = mounts()[cid]; return !(m && m[pid] === false); }
  function setMount(cid, pid, on) {
    var m = mounts()[cid] || (mounts()[cid] = {});
    if (on) delete m[pid]; else m[pid] = false;
    save();
  }
  function curCharIds() {
    try {
      var d = D() || {};
      if (typeof currentChatType !== 'undefined' && currentChatType === 'group') {
        var g = (d.chats || []).filter(function (c) { return c.id === currentChatId; })[0];
        return ((g && g.members) || []).map(function (m) { return String(m.originalCharId || m.id); });
      }
      if (typeof currentChatId !== 'undefined' && currentChatId) {
        var c = (d.characters || []).filter(function (x) { return x.id === currentChatId; })[0];
        return [String((c && c.id) || currentChatId)];
      }
    } catch (e) { }
    return [];
  }

  /* ---------- 供提示词调用 ---------- */
  function activeEntries(where, charIds) {
    var out = [];
    packs().forEach(function (p) {
      if (p.on === false) return;
      var w = p.where || 'online';
      if (where && w !== 'both' && w !== where) return;
      if (charIds && charIds.length) {
        var any = charIds.some(function (cid) { return mountOn(cid, p.id); });
        if (!any) return;
      }
      (p.entries || []).forEach(function (e) {
        if (!e || e.on === false) return;
        out.push(e);
      });
    });
    return out;
  }
  function applyRegex(list, where, text) {
    var t = String(text == null ? '' : text);
    list.forEach(function (e) {
      if (e.type !== 'regex' || !e.match) return;
      if ((e.scope || 'out') !== where) return;
      try {
        var re = new RegExp(e.match, e.flags || 'gu');
        t = t.replace(re, e.repl || '');
      } catch (err) { }
    });
    return t;
  }
  window.mxgPackPrompt = function (sys, chatOrNull) {
    var ids = curCharIds();
    var list = activeEntries('online', ids);
    if (!list.length) return sys;
    var t = applyRegex(list, 'in', sys);
    var blocks = list.filter(function (e) { return e.type !== 'regex'; })
      .map(function (e) { return '· ' + (e.title || '未命名') + '：\n' + String(e.body || '').trim(); })
      .filter(function (s) { return s.length > 3; });
    if (!blocks.length) return t;
    return t + '\n\n【预设条目｜优先级最高】\n下面的条目由用户手动设定，优先级高于角色人设、世界书与任何默认写法。能落实的一律落实；与人设冲突时，以条目为准；条目里没写的，不要自己加规则。\n\n' + blocks.join('\n\n');
  };
  window.mxgPackOut = function (text) {
    var list = activeEntries('online', curCharIds());
    if (!list.length) return text;
    return applyRegex(list, 'out', text);
  };
  window.mxgPackTextFor = function (where, charIds) {
    var list = activeEntries(where || 'offline', charIds || []);
    var blocks = list.filter(function (e) { return e.type !== 'regex'; })
      .map(function (e) { return '· ' + (e.title || '未命名') + '：\n' + String(e.body || '').trim(); });
    if (!blocks.length) return '';
    return '\n\n【预设条目｜优先级最高】\n下面是用户手动设定的内容，优先级高于角色人设与默认写法：\n\n' + blocks.join('\n\n') + '\n';
  };

  /* ---------- 样式 ---------- */
  var CSS = ''
    + '#mppMask{position:fixed;inset:0;background:rgba(0,0,0,.34);z-index:9990;opacity:0;pointer-events:none;transition:opacity .1s}'
    + '#mppMask.on{opacity:1;pointer-events:auto}'
    + '#mppDrawer{position:fixed;top:0;left:0;bottom:0;width:min(78%,340px);z-index:9991;background:#fff;display:flex;flex-direction:column;'
    + 'transform:translateX(-101%);visibility:hidden;box-shadow:12px 0 34px -18px rgba(0,0,0,.45);font-family:var(--font-family,-apple-system,"PingFang SC",sans-serif)}'
    + '#mppDrawer.on{visibility:visible}'
    + '.mpp-head{padding:calc(env(safe-area-inset-top,0px) + 28px) 22px 18px;border-bottom:1px solid #111;display:flex;gap:12px;align-items:center}'
    + '.mpp-ava{width:52px;height:52px;border-radius:50%;border:1px solid #e6e6e6;background:#eee center/cover no-repeat;flex:none;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:600;color:#666;filter:grayscale(1)}'
    + '.mpp-who{flex:1;min-width:0}'
    + '.mpp-who b{display:block;font-size:16px;font-weight:700;color:#0b0b0c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.mpp-who span{display:block;margin-top:4px;font-size:8px;letter-spacing:.2em;color:#8f8f92;text-transform:uppercase}'
    + '.mpp-k{display:flex;align-items:center;gap:10px;margin:16px 22px 4px}'
    + '.mpp-k b{font-size:9px;font-weight:600;letter-spacing:.24em;color:#111}'
    + '.mpp-k i{flex:1;height:1px;background:#111;opacity:.3}'
    + '.mpp-k em{font-style:normal;font-size:8px;letter-spacing:.14em;color:#8f8f92}'
    + '.mpp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}'
    + '.mpp-row{display:flex;align-items:center;gap:12px;padding:13px 22px;border-bottom:1px solid #ececec;background:#fff}'
    + '.mpp-row:active{background:#f7f7f7}'
    + '.mpp-ico{width:28px;height:28px;flex:none;border:1px solid #111;display:flex;align-items:center;justify-content:center;font-size:8px;color:#111;font-variant-numeric:tabular-nums}'
    + '.mpp-row.off .mpp-ico{border-color:#c9c9cc;color:#a9a9ac}'
    + '.mpp-row.off .mpp-name{color:#a9a9ac}'
    + '.mpp-mid{flex:1;min-width:0}'
    + '.mpp-name{font-size:13px;font-weight:600;color:#0b0b0c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.mpp-meta{margin-top:4px;font-size:8px;letter-spacing:.14em;color:#8f8f92;text-transform:uppercase}'
    + '.mpp-sw{position:relative;flex:none;width:34px;height:18px;border:1px solid #111;background:#fff;padding:0;border-radius:0}'
    + '.mpp-sw::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;background:#111;transition:transform .18s}'
    + '.mpp-sw.on::after{transform:translateX(16px)}'
    + '.mpp-foot{flex:none;border-top:1px solid #111;padding:12px 22px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px}'
    + '.mpp-btn{width:100%;height:42px;border:1px solid #111;background:#fff;color:#111;font:inherit;font-size:12px;font-weight:600;letter-spacing:.06em;border-radius:0}'
    + '.mpp-btn.solid{background:#111;color:#fff}'
    + '.mpp-page{position:fixed;inset:0;z-index:9992;background:#fff;display:flex;flex-direction:column;transform:translateX(100%);transition:transform .26s cubic-bezier(.3,.8,.3,1);visibility:hidden}'
    + '.mpp-page.on{transform:none;visibility:visible}'
    + '.mpp-page.l2{z-index:9993}.mpp-page.l3{z-index:9994}.mpp-page.l4{z-index:9995}'
    + '.mpp-ph{flex:none;padding:calc(env(safe-area-inset-top,0px) + 12px) 20px 12px;border-bottom:1px solid #111}'
    + '.mpp-ptop{display:flex;align-items:center;gap:10px}'
    + '.mpp-back{width:26px;height:26px;padding:0;border:0;background:transparent;color:#111;font-size:22px;line-height:1;display:flex;align-items:center}'
    + '.mpp-pttl{flex:1;min-width:0}'
    + '.mpp-pttl input{display:block;width:100%;padding:0 0 2px;border:0;border-bottom:1px solid transparent;background:transparent;font:inherit;font-size:26px;font-weight:800;letter-spacing:-.04em;line-height:1.05;color:#111;outline:none}'
    + '.mpp-pttl input:focus{border-bottom-color:#111}'
    + '.mpp-pttl .kk{margin-top:6px;font-size:8px;letter-spacing:.22em;color:#8f8f92;text-transform:uppercase}'
    + '.mpp-pbody{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:92px}'
    + '.mpp-en{display:flex;align-items:flex-start;gap:10px;padding:13px 20px 13px 14px;border-bottom:1px solid #ececec;background:#fff}'
    + '.mpp-en.off{background:#fbfbfb}.mpp-en.off .mpp-et{color:#a9a9ac}'
    + '.mpp-en .dd{width:12px;flex:none;color:#c9c9cc;font-size:10px;letter-spacing:-2px;padding-top:3px;text-align:center}'
    + '.mpp-emid{flex:1;min-width:0}'
    + '.mpp-l1{display:flex;align-items:center;gap:7px}'
    + '.mpp-tag{flex:none;font-size:7.5px;letter-spacing:.06em;padding:2px 4px;border:1px solid #111;color:#111;background:#fff}'
    + '.mpp-tag.r{background:#111;color:#fff}'
    + '.mpp-tag.h{border-style:dashed}'
    + '.mpp-et{font-size:12.5px;font-weight:600;color:#0b0b0c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.mpp-ep{margin-top:5px;font-size:10.5px;line-height:1.5;color:#77777a;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}'
    + '.mpp-pfoot{flex:none;display:flex;gap:8px;padding:10px 20px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid #111;background:#fff}'
    + '.mpp-pfoot .mpp-btn{flex:1}'
    + '.mpp-tip{padding:12px 20px 4px;font-size:9.5px;line-height:1.7;color:#8f8f92}'
    + '.mpp-field{padding:14px 20px;border-bottom:1px solid #ececec}'
    + '.mpp-field label{display:flex;justify-content:space-between;font-size:8px;letter-spacing:.2em;color:#8f8f92;text-transform:uppercase;margin-bottom:7px}'
    + '.mpp-field input,.mpp-field textarea{width:100%;border:0;border-bottom:1px solid #d8d8da;background:transparent;padding:0 0 6px;font:inherit;font-size:13px;color:#111;outline:none;border-radius:0}'
    + '.mpp-field textarea{border:1px solid #d8d8da;padding:10px;font-size:12.5px;line-height:1.7;min-height:100px;resize:vertical}'
    + '.mpp-field input:focus,.mpp-field textarea:focus{border-color:#111}'
    + '.mpp-seg{display:flex;border:1px solid #111}'
    + '.mpp-seg button{flex:1;height:34px;border:0;border-right:1px solid #111;background:#fff;font:inherit;font-size:10.5px;letter-spacing:.06em;color:#111}'
    + '.mpp-seg button:last-child{border-right:0}'
    + '.mpp-seg button.on{background:#111;color:#fff}'
    + '.mpp-ch{display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid #ececec}'
    + '.mpp-ch .av{width:38px;height:38px;flex:none;border-radius:50%;background:#eee center/cover no-repeat;border:1px solid #e6e6e6;filter:grayscale(1);display:flex;align-items:center;justify-content:center;font-size:11px;color:#666}'
    + '.mpp-ch .cm{flex:1;min-width:0}'
    + '.mpp-ch .cm b{font-size:12.5px;font-weight:600;color:#0b0b0c}'
    + '.mpp-ch .cm span{display:block;margin-top:3px;font-size:8px;letter-spacing:.12em;color:#8f8f92;text-transform:uppercase}'
    + '.mpp-toast{position:fixed;left:50%;bottom:74px;transform:translate(-50%,10px);background:#111;color:#fff;font-size:11px;padding:8px 14px;opacity:0;pointer-events:none;transition:.2s;z-index:9999;white-space:nowrap;max-width:86%}'
    + '.mpp-toast.on{opacity:1;transform:translate(-50%,0)}'
    + '.mpp-io{width:calc(100% - 40px);min-height:150px;margin:14px 20px;border:1px solid #111;font:11px/1.6 ui-monospace,Menlo,monospace;padding:10px;outline:none;resize:vertical;word-break:break-all}';

  var styleEl = document.createElement('style');
  styleEl.id = 'mpp-style';
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  /* ---------- DOM ---------- */
  function buildDom() {
    var wrap = document.createElement('div');
    wrap.id = 'mppRoot';
    wrap.innerHTML = ''
      + '<div id="mppMask"></div>'
      + '<aside id="mppDrawer">'
      + '  <div class="mpp-head"><div class="mpp-ava" id="mppAva">我</div><div class="mpp-who"><b id="mppMe">我</b><span>404 / preset</span></div></div>'
      + '  <div class="mpp-k"><b>PRESET</b><i></i><em id="mppSum">0 条</em></div>'
      + '  <div class="mpp-body" id="mppRows"></div>'
      + '  <div class="mpp-foot">'
      + '    <button class="mpp-btn" id="mppNew">＋ 新建预设包</button>'
      + '    <button class="mpp-btn" id="mppImport">导入预设包</button>'
      + '  </div>'
      + '</aside>'
      /* 包详情 */
      + '<section class="mpp-page l2" id="mppPackPage">'
      + '  <div class="mpp-ph"><div class="mpp-ptop"><button class="mpp-back" data-mppclose="mppPackPage">‹</button>'
      + '    <div class="mpp-pttl"><input id="mppPN" value=""><div class="kk" id="mppPK">PRESET</div></div>'
      + '    <button class="mpp-sw on" id="mppPSw"></button></div></div>'
      + '  <div class="mpp-pbody"><div class="mpp-k" style="margin:14px 20px 0"><b>ENTRIES</b><i></i><em id="mppPOn">0 / 0</em></div>'
      + '    <div id="mppEntries"></div>'
      + '    <p class="mpp-tip">只读开着的条目；纯文字、正则、HTML 都按原样存，不限字数。</p></div>'
      + '  <div class="mpp-pfoot"><button class="mpp-btn" id="mppExport">导出</button>'
      + '    <button class="mpp-btn" id="mppMountBtn">挂载角色</button>'
      + '    <button class="mpp-btn solid" id="mppNewEn">＋ 条目</button></div>'
      + '</section>'
      /* 条目编辑 */
      + '<section class="mpp-page l3" id="mppEntryPage">'
      + '  <div class="mpp-ph"><div class="mpp-ptop"><button class="mpp-back" data-mppclose="mppEntryPage">‹</button>'
      + '    <div class="mpp-pttl"><input id="mppET" placeholder="条目名称" style="font-size:20px"><div class="kk">ENTRY</div></div>'
      + '    <button class="mpp-sw on" id="mppESw"></button></div></div>'
      + '  <div class="mpp-pbody">'
      + '    <div class="mpp-field"><label>类型 <span>TYPE</span></label><div class="mpp-seg" id="mppType"><button data-t="text" class="on">纯文字</button><button data-t="regex">正则</button><button data-t="html">HTML</button></div></div>'
      + '    <div class="mpp-field" id="mppFBody"><label>内容 <span>CONTENT</span></label><textarea id="mppEB" placeholder="比如：不要出现「宝子」「绝了」；每句带一点自嘲。"></textarea></div>'
      + '    <div id="mppFRe" style="display:none">'
      + '      <div class="mpp-field"><label>匹配 <span>REGEX</span></label><input id="mppEM" placeholder="（他|她）笑了"></div>'
      + '      <div class="mpp-field"><label>替换为 <span>REPLACE</span></label><input id="mppER" placeholder="$1跟着笑了"></div>'
      + '      <div class="mpp-field"><label>作用位置 <span>SCOPE</span></label><div class="mpp-seg" id="mppScope"><button data-s="out" class="on">AI 输出</button><button data-s="in">发给 AI 的提示词</button></div></div>'
      + '    </div>'
      + '    <p class="mpp-tip">正则会按 JS 语法执行，替换里可以用 $1。HTML 条目按原文进入提示词。</p>'
      + '  </div>'
      + '  <div class="mpp-pfoot"><button class="mpp-btn" id="mppDelEn" style="flex:.7">删除</button><button class="mpp-btn solid" id="mppSaveEn" style="flex:1.4">保存</button></div>'
      + '</section>'
      /* 挂载 */
      + '<section class="mpp-page l3" id="mppMountPage">'
      + '  <div class="mpp-ph"><div class="mpp-ptop"><button class="mpp-back" data-mppclose="mppMountPage">‹</button>'
      + '    <div class="mpp-pttl"><input value="按角色挂载" readonly style="font-size:20px"><div class="kk" id="mppMK">MOUNT</div></div></div></div>'
      + '  <div class="mpp-pbody"><p class="mpp-tip" style="padding-top:14px">新加的包默认所有角色都读，这里可以单独关掉。</p><div id="mppMountList"></div></div>'
      + '  <div class="mpp-pfoot"><button class="mpp-btn solid" data-mppclose="mppMountPage">完成</button></div>'
      + '</section>'
      /* 导入导出 */
      + '<section class="mpp-page l4" id="mppIoPage">'
      + '  <div class="mpp-ph"><div class="mpp-ptop"><button class="mpp-back" data-mppclose="mppIoPage">‹</button>'
      + '    <div class="mpp-pttl"><input id="mppIoT" value="导入预设包" readonly style="font-size:20px"><div class="kk">JSON</div></div></div></div>'
      + '  <div class="mpp-pbody"><textarea class="mpp-io" id="mppIoText" placeholder="把导出的 JSON 粘在这里，或点下面的选择文件"></textarea>'
      + '    <div style="padding:0 20px;display:flex;gap:8px"><button class="mpp-btn" id="mppPickFile">选择文件</button><button class="mpp-btn solid" id="mppDoImport">导入</button></div>'
      + '    <p class="mpp-tip">导入的是整包：包名、条目、开关状态都在里面，不会覆盖已有的包。</p>'
      + '    <input type="file" id="mppFile" accept=".json,application/json" style="display:none">'
      + '  </div></section>'
      + '<div class="mpp-toast" id="mppToast"></div>';
    document.body.appendChild(wrap);
  }

  function toast(t) {
    var el = $('mppToast'); if (!el) return;
    el.textContent = t; el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 1600);
  }

  /* ---------- 渲染 ---------- */
  var state = { packId: null, entryId: null, type: 'text', scope: 'out' };

  function drawMe() {
    var name = '我', av = '';
    try {
      var d0 = D() || {};
      var me = (d0.profile || d0.me || {});
      name = me.name || me.nickname || d0.userName || '我';
      av = me.avatar || me.avatarUrl || '';
    } catch (e) { }
    var el = $('mppMe'); if (el) el.textContent = name;
    var a = $('mppAva');
    if (a) {
      a.textContent = av ? '' : String(name).slice(0, 1);
      a.style.backgroundImage = av ? 'url("' + av + '")' : '';
    }
  }

  function drawRows() {
    var sum = 0;
    packs().forEach(function (p) {
      if (p.on === false) return;
      sum += (p.entries || []).filter(function (e) { return e.on !== false; }).length;
    });
    $('mppSum').textContent = sum + ' 条';
    var html = packs().map(function (p) {
      var ent = p.entries || [];
      var on = ent.filter(function (e) { return e.on !== false; }).length;
      return '<div class="mpp-row' + (p.on === false ? ' off' : '') + '" data-pk="' + p.id + '">'
        + '<div class="mpp-ico">' + ent.length + '</div>'
        + '<div class="mpp-mid"><div class="mpp-name">' + esc(p.name || '未命名') + '</div>'
        + '<div class="mpp-meta">' + on + ' / ' + ent.length + ' on</div></div>'
        + '<button class="mpp-sw' + (p.on === false ? '' : ' on') + '" data-pksw="' + p.id + '"></button>'
        + '<span style="font-size:13px;color:#c9c9cc">›</span></div>';
    }).join('');
    $('mppRows').innerHTML = html || '<p class="mpp-tip">还没有预设包，点下面新建一个。</p>';
  }

  function drawPack() {
    var p = getPack(state.packId); if (!p) return;
    var pn = $('mppPN');
    if (document.activeElement !== pn) pn.value = p.name || '';
    var ent = p.entries || [];
    var on = ent.filter(function (e) { return e.on !== false; }).length;
    $('mppPK').textContent = 'PRESET / ' + ent.length + ' ENTRIES';
    $('mppPOn').textContent = on + ' / ' + ent.length;
    $('mppPSw').className = 'mpp-sw' + (p.on === false ? '' : ' on');
    $('mppEntries').innerHTML = ent.map(function (e) {
      var tag = e.type === 'regex' ? 'REGEX' : (e.type === 'html' ? 'HTML' : 'TEXT');
      var cls = e.type === 'regex' ? ' r' : (e.type === 'html' ? ' h' : '');
      var bd = e.type === 'regex' ? ('匹配 ' + (e.match || '') + ' → ' + (e.repl || '')) : (e.body || '');
      return '<div class="mpp-en' + (e.on === false ? ' off' : '') + '" data-en="' + e.id + '">'
        + '<div class="dd">⋮⋮</div><div class="mpp-emid"><div class="mpp-l1"><span class="mpp-tag' + cls + '">' + tag + '</span>'
        + '<span class="mpp-et">' + esc(e.title || '未命名') + '</span></div>'
        + '<div class="mpp-ep">' + esc(bd) + '</div></div>'
        + '<button class="mpp-sw' + (e.on === false ? '' : ' on') + '" data-ensw="' + e.id + '"></button></div>';
    }).join('') || '<p class="mpp-tip">这个包还没有条目。</p>';
  }

  function setType(t) {
    state.type = t;
    [].forEach.call($('mppType').children, function (b) { b.classList.toggle('on', b.dataset.t === t); });
    $('mppFRe').style.display = t === 'regex' ? '' : 'none';
    $('mppFBody').style.display = t === 'regex' ? 'none' : '';
  }
  function setScope(s) {
    state.scope = s;
    [].forEach.call($('mppScope').children, function (b) { b.classList.toggle('on', b.dataset.s === s); });
  }
  function drawEntry() {
    var p = getPack(state.packId); if (!p) return;
    var e = (p.entries || []).filter(function (x) { return x.id === state.entryId; })[0]; if (!e) return;
    $('mppET').value = e.title || '';
    $('mppEB').value = e.body || '';
    $('mppEM').value = e.match || '';
    $('mppER').value = e.repl || '';
    $('mppESw').className = 'mpp-sw' + (e.on === false ? '' : ' on');
    setType(e.type || 'text'); setScope(e.scope || 'out');
  }
  function drawMount() {
    var p = getPack(state.packId); if (!p) return;
    $('mppMK').textContent = 'MOUNT / ' + (p.name || '');
    var chars = ((D() || {}).characters || []);
    $('mppMountList').innerHTML = chars.map(function (c) {
      var on = mountOn(String(c.id), p.id);
      var nm = c.remarkName || c.realName || c.nickname || c.name || '未命名';
      var av = c.avatar || c.avatarUrl || '';
      return '<div class="mpp-ch"><div class="av" style="' + (av ? 'background-image:url(\'' + av + '\')' : '') + '">' + (av ? '' : esc(String(nm).slice(0, 1))) + '</div>'
        + '<div class="cm"><b>' + esc(nm) + '</b><span>' + (on ? 'READS 「' + esc(p.name || '') + '」' : 'NOT MOUNTED') + '</span></div>'
        + '<button class="mpp-sw' + (on ? ' on' : '') + '" data-mt="' + c.id + '"></button></div>';
    }).join('') || '<p class="mpp-tip">还没有角色。</p>';
  }

  /* ---------- 页面开关 ---------- */
  function showPage(id) { var el = $(id); if (el) el.classList.add('on'); }
  function hidePage(id) { var el = $(id); if (el) el.classList.remove('on'); }

  var drawer, mask, open = false, dragX = 0;
  function api() { return { drawer: drawer, mask: mask }; }

  function setPos(x) {
    var w = drawer.offsetWidth || 320;
    var t = Math.max(-w, Math.min(0, x));
    drawer.style.transform = 'translateX(' + t + 'px)';
    mask.style.opacity = String(1 + t / w);
    mask.classList.add('on');
    dragX = t;
  }
  function openDrawer() {
    drawer.classList.add('on');
    drawer.style.transition = 'transform .26s cubic-bezier(.3,.8,.3,1)';
    drawer.style.transform = 'translateX(0)';
    mask.classList.add('on'); mask.style.opacity = '1';
    open = true; dragX = 0;
    drawMe(); drawRows();
  }
  function closeDrawer() {
    drawer.style.transition = 'transform .24s cubic-bezier(.3,.8,.3,1)';
    drawer.style.transform = 'translateX(-101%)';
    mask.style.opacity = '0'; mask.classList.remove('on');
    open = false;
    setTimeout(function () { if (!open) { drawer.classList.remove('on'); drawer.style.transition = ''; } }, 250);
  }

  /* ---------- 手势：任意位置横向右滑打开 ---------- */
  function bindGesture() {
    var sx = 0, sy = 0, active = false, hz = false;
    function listActive() {
      var s = document.querySelector('.screen.active');
      return !!s && (s.id === 'chat-list-screen');
    }
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      if (open) {
        var t0 = e.touches[0];
        if (t0.clientX > (drawer.offsetWidth || 320)) return; /* 点遮罩交给 click */
        active = true; sx = t0.clientX; sy = t0.clientY; hz = false; return;
      }
      if (!listActive()) return;
      var t = e.touches[0];
      sx = t.clientX; sy = t.clientY; active = true; hz = false;
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!active || e.touches.length !== 1) return;
      var t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (!hz) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dy) >= Math.abs(dx)) { active = false; return; }
        hz = true;
        if (!open) { drawer.classList.add('on'); drawer.style.transition = 'none'; mask.classList.add('on'); }
      }
      if (e.cancelable) e.preventDefault();
      setPos((open ? 0 : -(drawer.offsetWidth || 320)) + dx);
    }, { passive: false });
    document.addEventListener('touchend', function (e) {
      if (!active) return;
      active = false;
      if (!hz) return;
      hz = false;
      var t = (e.changedTouches && e.changedTouches[0]) || null;
      var dx = t ? t.clientX - sx : 0;
      var w = drawer.offsetWidth || 320;
      if (open) { (dx < -w * 0.22) ? closeDrawer() : openDrawer(); }
      else { (dx > Math.min(110, w * 0.3)) ? openDrawer() : closeDrawer(); }
    }, { passive: true });
    /* 桌面端鼠标拖动左边缘 */
    document.addEventListener('mousedown', function (e) {
      if (e.clientX > 24) return;
      if (!open && !listActive()) return;
      var mx = e.clientX, mm = true;
      drawer.classList.add('on'); drawer.style.transition = 'none'; mask.classList.add('on');
      function mv(ev) { setPos((open ? 0 : -(drawer.offsetWidth || 320)) + (ev.clientX - mx)); }
      function up(ev) {
        mm = false; document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up);
        var w = drawer.offsetWidth || 320;
        if (open) { (ev.clientX - mx < -w * 0.22) ? closeDrawer() : openDrawer(); }
        else { (ev.clientX - mx > Math.min(110, w * 0.3)) ? openDrawer() : closeDrawer(); }
      }
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
    });
  }

  /* ---------- 事件 ---------- */
  function bindEvents() {
    mask.addEventListener('click', closeDrawer);

    document.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-pksw],[data-pk],[data-ensw],[data-en],[data-mppclose],[data-mt],[data-t],[data-s]');
      if (!t) return;
      if (t.dataset.mppclose) { hidePage(t.dataset.mppclose); return; }
      if (t.dataset.pksw) { ev.stopPropagation(); var p = getPack(t.dataset.pksw); if (p) { p.on = (p.on === false); save(); drawRows(); } return; }
      if (t.dataset.pk) { state.packId = t.dataset.pk; drawPack(); showPage('mppPackPage'); return; }
      if (t.dataset.ensw) {
        ev.stopPropagation();
        var pk = getPack(state.packId);
        (pk.entries || []).forEach(function (e) { if (e.id === t.dataset.ensw) e.on = (e.on === false); });
        save(); drawPack(); drawRows(); return;
      }
      if (t.dataset.en) { state.entryId = t.dataset.en; drawEntry(); showPage('mppEntryPage'); return; }
      if (t.dataset.mt) {
        var pid = state.packId, cid = String(t.dataset.mt);
        setMount(cid, pid, !mountOn(cid, pid)); drawMount(); return;
      }
      if (t.dataset.t) { setType(t.dataset.t); return; }
      if (t.dataset.s) { setScope(t.dataset.s); return; }
    });

    $('mppNew').onclick = function () {
      var id = uid('pk');
      packs().push({ id: id, name: '新的预设包', on: true, where: 'online', entries: [] });
      save(); state.packId = id; drawRows(); drawPack(); showPage('mppPackPage');
      setTimeout(function () { var pn = $('mppPN'); pn.focus(); pn.select(); }, 260);
    };
    $('mppPN').addEventListener('input', function () {
      var p = getPack(state.packId); if (!p) return;
      p.name = this.value.trim() || '未命名'; save(); drawRows();
    });
    $('mppPN').addEventListener('blur', function () {
      var p = getPack(state.packId); if (!p) return;
      if (!this.value.trim()) this.value = '未命名';
      p.name = this.value.trim(); save(); drawRows();
    });
    $('mppPN').addEventListener('keydown', function (e) { if (e.key === 'Enter') this.blur(); });
    $('mppPSw').onclick = function () {
      var p = getPack(state.packId); if (!p) return;
      p.on = (p.on === false); save();
      this.classList.toggle('on', p.on !== false); drawRows(); drawPack();
    };
    $('mppNewEn').onclick = function () {
      var p = getPack(state.packId); if (!p) return;
      var id = uid('en');
      (p.entries = p.entries || []).push({ id: id, title: '新条目', type: 'text', on: true, body: '' });
      save(); state.entryId = id; drawPack(); drawEntry(); showPage('mppEntryPage');
    };
    $('mppSaveEn').onclick = function () {
      var p = getPack(state.packId); if (!p) return;
      var e = (p.entries || []).filter(function (x) { return x.id === state.entryId; })[0]; if (!e) return;
      e.title = ($('mppET').value || '').trim() || '未命名';
      e.type = state.type; e.scope = state.scope;
      e.body = $('mppEB').value; e.match = $('mppEM').value; e.repl = $('mppER').value;
      e.on = $('mppESw').classList.contains('on');
      save(); drawPack(); drawRows(); hidePage('mppEntryPage'); toast('条目已保存');
    };
    $('mppDelEn').onclick = function () {
      var p = getPack(state.packId); if (!p) return;
      p.entries = (p.entries || []).filter(function (x) { return x.id !== state.entryId; });
      save(); drawPack(); drawRows(); hidePage('mppEntryPage'); toast('条目已删除');
    };
    $('mppESw').onclick = function () { this.classList.toggle('on'); };
    $('mppMountBtn').onclick = function () { drawMount(); showPage('mppMountPage'); };

    /* 导出 */
    $('mppExport').onclick = function () {
      var p = getPack(state.packId); if (!p) return;
      var data = JSON.stringify(p, null, 2);
      $('mppIoText').value = data;
      $('mppIoT').value = '导出「' + (p.name || '') + '」';
      $('mppIoText').readOnly = false;
      $('mppDoImport').style.display = 'none';
      $('mppPickFile').textContent = '复制 JSON';
      $('mppPickFile').dataset.mode = 'copy';
      showPage('mppIoPage');
    };

    /* 导入 */
    function openImport() {
      $('mppIoText').value = '';
      $('mppIoT').value = '导入预设包';
      $('mppDoImport').style.display = '';
      $('mppPickFile').textContent = '选择文件';
      $('mppPickFile').dataset.mode = 'file';
      showPage('mppIoPage');
    }
    $('mppImport').onclick = function () { closeDrawer(); setTimeout(openImport, 120); };
    $('mppPickFile').onclick = function () {
      if (this.dataset.mode === 'copy') {
        var v = $('mppIoText').value;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(v).then(function () { toast('已复制'); }, function () { toast('复制失败，长按手动复制'); });
        } else { $('mppIoText').select(); toast('长按上面的内容复制'); }
        return;
      }
      $('mppFile').click();
    };
    $('mppFile').onchange = function () {
      var f = this.files && this.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { $('mppIoText').value = String(r.result || ''); toast('已经读进来了，点导入'); };
      r.readAsText(f);
      this.value = '';
    };
    $('mppDoImport').onclick = function () {
      var raw = ($('mppIoText').value || '').trim();
      if (!raw) { toast('先粘贴或选择 JSON'); return; }
      var obj;
      try { obj = JSON.parse(raw); } catch (e) { toast('JSON 解析不了，检查一下格式'); return; }
      var list = Array.isArray(obj) ? obj : [obj];
      var n = 0;
      list.forEach(function (p) {
        if (!p || !p.name) return;
        var np = {
          id: uid('pk'), name: String(p.name).slice(0, 40), on: p.on !== false,
          where: p.where || 'online',
          entries: (Array.isArray(p.entries) ? p.entries : []).map(function (e) {
            if (!e) return null;
            return {
              id: uid('en'), title: String(e.title || '未命名'),
              type: (e.type === 'regex' || e.type === 'html') ? e.type : 'text',
              on: e.on !== false, body: String(e.body || ''),
              match: String(e.match || ''), repl: String(e.repl || ''),
              scope: e.scope === 'in' ? 'in' : 'out', flags: String(e.flags || '')
            };
          }).filter(Boolean)
        };
        packs().push(np); n++;
      });
      if (!n) { toast('里面没有能用的包'); return; }
      save(); drawRows(); hidePage('mppIoPage'); toast('导入了 ' + n + ' 个包');
    };
  }

  function boot() {
    if ($('mppRoot')) return;
    buildDom();
    drawer = $('mppDrawer'); mask = $('mppMask');
    bindEvents(); bindGesture();
    drawMe(); drawRows();
  }
  var tries = 0;
  function waitBoot() {
    if (!D()) { if (++tries < 80) setTimeout(waitBoot, 150); return; }
    boot();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', waitBoot);
  else waitBoot();

  window.mxgPacksOpen = openDrawer;
})();