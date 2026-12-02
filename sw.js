/* 麻辣香锅鸡 Service Worker
   页面（index.html）改为「缓存优先 + 后台刷新」：
   - 有缓存：立刻返回，不等 3.9MB 下载（打开即秒进），同时在后台悄悄换最新版
   - 无缓存：等网络，成功后写入缓存
   其他静态资源：缓存优先 + 后台更新
   远端慢、刷新转圈时，这套策略能保证第二次打开不再受网络拖累 */
const CACHE_NAME = 'mxl-gj-shell-v24';
const APP_SHELL = ['./manifest.json', './icon.png', './icon-192.png', './icon-maskable.png', './assets/VFSong.woff2'];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME)
            .then((c) => c.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
            .catch(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null))))
            .then(() => self.clients.claim())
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
            if (hit) {
                e.waitUntil(net);
                return hit;
            }
            const res = await net;
            if (res) return res;
            return (await caches.match('./index.html')) ||
                new Response('离线：请先联网打开一次。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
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
