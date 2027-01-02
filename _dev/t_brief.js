const puppeteer = require('/opt/runtime/nodejs/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/local/bin/chromium', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.evaluateOnNewDocument(() => {
    localStorage.setItem('mxg_user_ok', '1'); localStorage.setItem('mxg_user_token', 't');
    window.__sys = []; window.__reqs = 0;
    const REPLY = '[旁白：他抬眼看了看你]\nおや、君か。今日はどうした？\n【心声】\n表层：她好像有事。\n深层：其实我一直在等。\n【译】\n哦，是你啊。今天怎么了？';
    const orig = window.fetch;
    window.fetch = function (u, o) {
      const url = String(u && u.url || u);
      if (url.indexOf('/v1/chat/completions') >= 0 && o && o.method === 'POST') {
        const body = JSON.parse(o.body); window.__reqs++;
        window.__sys.push(String(body.messages[0].content || ''));
        const sse = ('data: ' + JSON.stringify({ choices: [{ delta: { content: REPLY } }] }) + '\n\ndata: [DONE]\n\n');
        return Promise.resolve(new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } }));
      }
      return orig.apply(this, arguments);
    };
  });
  await p.goto('http://127.0.0.1:8901/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForFunction(() => window.db && window.__mxgCallTest, { timeout: 40000 });
  await new Promise(r => setTimeout(r, 1600));
  await p.evaluate(() => {
    if (!db.masks || !db.masks.length) db.masks = [{ id: 'm1', name: '小雨' }];
    db.characters.push({ id: 'h3', realName: '凛', remarkName: '凛', myName: '小雨', persona: '冷淡、话少、嘴硬', outputLang: '日语', autoTranslate: true, maskIds: ['m1'],
      history: [{ role: 'assistant', content: 'お前、また来たのか。', trans: '你又来了啊。', sideNote: { surface: 'x', deep: 'y' }, ts: Date.now() - 60000 }] });
    db.apiSettings.url = 'https://mock.api.com'; db.apiSettings.key = 'k'; db.apiSettings.model = 'gpt-4o-mini'; db.apiSettings.provider = 'openai';
    try { saveData(); } catch (e) {}
  });
  await new Promise(r => setTimeout(r, 500));
  await p.evaluate(() => window.__mxgCallTest.enter('h3'));
  await new Promise(r => setTimeout(r, 700));
  await p.evaluate(() => { const btn = document.getElementById('get-reply-btn'); if (btn) btn.click(); });
  await new Promise(r => setTimeout(r, 5500));
  const r = await p.evaluate(() => {
    const sys = window.__sys[0] || '';
    const ch = db.characters.find(c => c.id === 'h3');
    const last = (ch.history || []).filter(m => m.role === 'assistant').slice(-1)[0];
    return { reqs: window.__reqs, hasWho: sys.indexOf('是谁在说话') >= 0, hasCall: sys.indexOf('原文用 君') >= 0,
      hasPair: sys.indexOf('TA 以前的中文说法') >= 0, hasOrder: sys.indexOf('【译】永远排在【心声】后面') >= 0,
      trans: last ? String(last.trans || '') : '', sn: last && last.sideNote ? last.sideNote.surface : null };
  });
  console.log(JSON.stringify(r, null, 1));
  console.log('ERRS', errs.slice(0, 3));
  await b.close();
})();
