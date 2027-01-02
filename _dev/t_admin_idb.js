const puppeteer = require('/opt/runtime/nodejs/node_modules/puppeteer-core');
const IDBTOK = `() => new Promise(r => { const q = indexedDB.open('mxg-admin-db',1); q.onsuccess=()=>{ const d=q.result; try{ const g=d.transaction('kv','readonly').objectStore('kv').get('mxg_admin_token_v1'); g.onsuccess=()=>r(g.result||null); g.onerror=()=>r('GETERR'); }catch(e){ r('NO_STORE'); } }; q.onerror=()=>r('NOIDB'); })`;
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/local/bin/chromium', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.evaluateOnNewDocument(() => {
    const orig = window.fetch;
    window.fetch = function (u, o) {
      const url = String(u && u.url || u);
      if (url.indexOf('tcloudbase.com/api') >= 0 && o && o.method === 'POST') {
        let body = {}; try { body = JSON.parse(o.body); } catch (e) {}
        let out;
        if (body.action === 'admin_login') out = (body.password === 'pw123') ? { ok: true, token: 'TOK-IDB-1' } : { ok: false, error: '密码错误' };
        else if (body.action === 'admin_codes') out = { ok: body.x_admin || true, codes: [] };
        else if (body.action === 'admin_accounts') out = { ok: true, accounts: [{ id: 'u1', username: 'xiaoyu', status: 'ok', qq: '123456', password: 'p', code: 'A1', createdAt: Date.now(), devices: [] }] };
        else out = { ok: true };
        return Promise.resolve(new Response(JSON.stringify(out), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return orig.apply(this, arguments);
    };
  });
  const st = async () => ({
    login: await p.evaluate(() => getComputedStyle(document.getElementById('loginBox')).display),
    main: await p.evaluate(() => document.getElementById('mainPanel').classList.contains('show')),
    idb: await p.evaluate(IDBTOK),
    ls: await p.evaluate(() => localStorage.getItem('mxg_admin_token_v1')),
    ss: await p.evaluate(() => sessionStorage.getItem('mxg_admin_token_v1')),
    hidden: await p.evaluate(() => document.documentElement.classList.contains('mxg-boot')),
    rows: await p.evaluate(() => document.querySelectorAll('#accountsBody tr').length)
  });
  await p.goto('http://127.0.0.1:8901/admin/', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1200));
  console.log('1 首次：', JSON.stringify(await st()));
  await p.type('#adminPw', 'pw123'); await p.click('#loginBtn');
  await new Promise(r => setTimeout(r, 1200));
  console.log('2 登录后：', JSON.stringify(await st()));
  await p.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1600));
  console.log('3 刷新后：', JSON.stringify(await st()));
  await p.goto('http://127.0.0.1:8901/admin.html', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1600));
  console.log('4 admin.html：', JSON.stringify(await st()));
  await p.evaluate(() => { const x = document.getElementById('logoutBtn'); if (x) x.click(); });
  await new Promise(r => setTimeout(r, 600));
  console.log('5 退出：', JSON.stringify(await st()));
  await p.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1200));
  console.log('6 退出后刷新：', JSON.stringify(await st()));
  console.log('ERRS', errs.slice(0, 3));
  await b.close();
})();
