const puppeteer = require('/opt/runtime/nodejs/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/local/bin/chromium', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.evaluateOnNewDocument(() => {
    localStorage.setItem('mxg_user_ok', '1'); localStorage.setItem('mxg_user_token', 't');
    window.__reqs = []; window.__mode = 'A';
    const T = {
      A: '[旁白：他抬眼看了看你]\nおや、君か。今日はどうした？\n【心声】\n表层：她好像有事。\n深层：其实我一直在等。\n【译】\n哦，是你啊。今天怎么了？',
      B: '[旁白：他抬眼看了看你]\nおや、君か。今日はどうした？\n【译】\n哦，是你啊。今天怎么了？\n【心声】\n表层：她好像有事。\n深层：其实我一直在等。',
      C: '[旁白：他抬眼看了看你]\nおや、君か。今日はどうした？\n【心声】\n表层：她好像有事。\n深层：其实我一直在等。'
    };
    const orig = window.fetch;
    window.fetch = function (u, o) {
      const url = String(u && u.url || u);
      if (url.indexOf('/v1/chat/completions') >= 0 && o && o.method === 'POST') {
        const body = JSON.parse(o.body);
        const sys = String((body.messages && body.messages[0] && body.messages[0].content) || '');
        window.__reqs.push({ trans: sys.indexOf('翻译器') >= 0 || sys.indexOf('译者') >= 0 });
        const content = T[window.__mode];
        if (body.stream) {
          const parts = content.match(/[\s\S]{1,10}/g) || [];
          const sse = parts.map(t => 'data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\n').join('') + 'data: [DONE]\n\n';
          return Promise.resolve(new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } }));
        }
        return Promise.resolve(new Response(JSON.stringify({ choices: [{ message: { role: 'assistant', content } }] }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return orig.apply(this, arguments);
    };
  });
  await p.goto('http://127.0.0.1:8901/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForFunction(() => window.db && window.__mxgCallTest, { timeout: 40000 });
  await new Promise(r => setTimeout(r, 1600));
  await p.evaluate(() => {
    if (!db.masks || !db.masks.length) db.masks = [{ id: 'm1', name: '小雨' }];
    db.characters.push({ id: 'h2', realName: '凛', remarkName: '凛', myName: '小雨', persona: '冷淡', outputLang: '日语', autoTranslate: true, history: [], maskIds: ['m1'] });
    db.apiSettings.url = 'https://mock.api.com'; db.apiSettings.key = 'k'; db.apiSettings.model = 'gpt-4o-mini'; db.apiSettings.provider = 'openai';
    try { saveData(); } catch (e) {}
  });
  await new Promise(r => setTimeout(r, 500));
  const run = async (mode) => {
    await p.evaluate((m) => { window.__mode = m; window.__reqs = []; window.__mxgCallTest.enter('h2'); }, mode);
    await new Promise(r => setTimeout(r, 700));
    await p.evaluate(() => { const btn = document.getElementById('get-reply-btn'); if (btn) btn.click(); });
    await new Promise(r => setTimeout(r, 5000));
    const r = await p.evaluate(() => {
      const ch = db.characters.find(c => c.id === 'h2');
      const last = (ch.history || []).filter(m => m.role === 'assistant').slice(-1)[0];
      return {
        reqs: (window.__reqs || []).length,
        content: last ? String(last.content).slice(0, 60) : null,
        trans: last ? String(last.trans || '') : '',
        sn: last && last.sideNote ? (last.sideNote.surface || '') + ' / ' + (last.sideNote.deep || '') : null
      };
    });
    await p.evaluate(() => { const ch = db.characters.find(c => c.id === 'h2'); ch.history = []; try { window.__mxgSaveLocal(db, { force: true }); } catch (e) {} });
    return r;
  };
  console.log('A 心声在前·译在后：', JSON.stringify(await run('A')));
  console.log('B 译在前·心声在后：', JSON.stringify(await run('B')));
  console.log('C 只有心声无译：', JSON.stringify(await run('C')));
  console.log('ERRS', errs.slice(0, 3));
  await b.close();
})();
