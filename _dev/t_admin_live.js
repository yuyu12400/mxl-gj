const puppeteer = require('/opt/runtime/nodejs/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/local/bin/chromium', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 780, deviceScaleFactor: 2 });
  await p.goto('https://mxlxgj.cn/admin/?t=' + Date.now(), { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise(r => setTimeout(r, 4000));
  const r = await p.evaluate(() => {
    const img = document.querySelector('.brand-avatar img');
    return { imgOk: img ? (img.complete && img.naturalWidth > 0) : null, h1: (document.querySelector('.login-box h1') || {}).textContent };
  });
  console.log(JSON.stringify(r));
  await p.screenshot({ path: '/home/user/mxl-gj-new/_dev/admin-live.png' });
  await b.close();
})();
