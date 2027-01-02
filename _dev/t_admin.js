const puppeteer = require('/opt/runtime/nodejs/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/local/bin/chromium', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 900, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8901/admin/', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 1200));
  const r = await p.evaluate(() => {
    const img = document.querySelector('.brand-avatar img');
    return {
      title: document.title,
      h1: (document.querySelector('.login-box h1') || {}).textContent,
      imgOk: img ? (img.complete && img.naturalWidth > 0) : null,
      imgSrc: img ? img.getAttribute('src') : null,
      btn: (document.querySelector('.primary-btn') || {}).textContent
    };
  });
  console.log(JSON.stringify(r));
  await p.screenshot({ path: '/home/user/mxl-gj-new/_dev/admin-new.png' });
  console.log('ERRS', errs.slice(0, 3));
  await b.close();
})();
