/* 麻辣香锅鸡 Service Worker
   页面（index.html）改为「网络优先 + 3 秒超时回退缓存」：
   - 联网时直接拿最新版并写入缓存，保证新版能立刻生效
   - 网络慢/离线（超过 3 秒）回退上一份缓存，保证不白屏
   其他静态资源：缓存优先 + 后台更新
   远端慢、刷新转圈时，这套策略能保证第二次打开不再受网络拖累 */
const CACHE_NAME = 'mxl-gj-shell-v238-optsfold-style';
const APP_SHELL = ['./manifest.json', './icon.png', './icon-192.png', './icon-maskable.png', './assets/VFSong.woff2', './assets/xiangguo.png'];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME)
            .then((c) => Promise.all(APP_SHELL.map((u) =>
                // cache:'reload' 绕过 HTTP/CDN 缓存，避免把旧文件装进新缓存
                fetch(u, { cache: 'reload' })
                    .then((r) => (r && r.ok ? c.put(u, r.clone()) : null))
                    .catch(() => null)
            )))
            .then(() => self.skipWaiting())
            .catch(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null))))
            .then(() => self.clients.claim())
            /* 旧缓存里可能还留着带右下角账号条的旧页面；激活新版本后让已打开的页面重新载入一次 */
            .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
            .then((clients) => Promise.all(clients.map((client) => {
                try { return client.navigate(client.url).catch(() => null); } catch (err) { return null; }
            })))
    );
});

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;

    if (req.mode === 'navigate') {
        e.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            const hit = await cache.match('./index.html');
            const net = fetch(req, { cache: 'no-store' }).then((res) => {
                if (res && res.status === 200) cache.put('./index.html', res.clone()).catch(() => {});
                return res;
            }).catch(() => null);
            const timer = new Promise((r) => setTimeout(() => r(null), 3000));
            const res = await Promise.race([net, timer]);
            if (res) return res;
            if (hit) { e.waitUntil(net); return hit; }
            const late = await net;
            if (late) return late;
            return (await caches.match('./index.html')) ||
                new Response('离线：请先联网打开一次。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        })());
        return;
    }

    // 子页面（travel.html 等 .html）同样网络优先，避免「新 JS + 旧页面」错配
    let isPage = false;
    try { isPage = /\.html$/.test(new URL(req.url).pathname); } catch (err) { isPage = false; }
    if (isPage) {
        e.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            const hit = await cache.match(req);
            const net = fetch(req, { cache: 'no-store' }).then((res) => {
                if (res && res.status === 200) cache.put(req, res.clone()).catch(() => {});
                return res;
            }).catch(() => null);
            const timer = new Promise((r) => setTimeout(() => r(null), 2500));
            const res = await Promise.race([net, timer]);
            if (res) return res;
            if (hit) { e.waitUntil(net); return hit; }
            const late = await net;
            if (late) return late;
            return hit || new Response('离线', { status: 503 });
        })());
        return;
    }

    e.respondWith(
        caches.match(req).then((hit) => {
            const network = fetch(req).then((res) => {
                if (res && res.status === 200 && (res.type === 'basic' || res.type === 'default')) {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
                }
                return res;
            }).catch(() => hit);
            return hit || network;
        })
    );
});
