const puppeteer = require('/opt/runtime/nodejs/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/local/bin/chromium', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const p = await b.newPage();
  await p.goto('http://127.0.0.1:8902/admin/', { waitUntil: 'domcontentloaded' });
  await p.evaluate(() => new Promise((res) => {
    const q = indexedDB.open('mxg-admin-db', 1);
    q.onupgradeneeded = () => { try { q.result.createObjectStore('kv'); } catch (e) {} };
    q.onsuccess = () => { const d = q.result; const tx = d.transaction('kv', 'readwrite'); tx.objectStore('kv').put('TOK-TEST', 'mxg_admin_token_v1'); tx.oncomplete = () => res(1); };
    q.onerror = () => res(0);
  }));
  const r = await p.evaluate(() => new Promise((res) => {
    const q = indexedDB.open('mxg-admin-db', 1);
    q.onsuccess = () => { const g = q.result.transaction('kv', 'readonly').objectStore('kv').get('mxg_admin_token_v1'); g.onsuccess = () => res({ v: g.result, ls: localStorage.getItem('mxg_admin_token_v1') }); };
  }));
  console.log('IDB 读写往返：', JSON.stringify(r));
  await b.close();
})();
