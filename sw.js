// 인터넷이 되면 항상 최신 페이지를, 안 되거나 3초 넘게 느리면 저장해 둔 페이지를 보여줌
const CACHE = 'barcode-page', PAGE = './';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(PAGE, { cache: 'reload' }))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const fresh = fetch(PAGE, { cache: 'no-cache' }).then(async r => {
    if (!r.ok) throw new Error(r.status);
    await (await caches.open(CACHE)).put(PAGE, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  const slow = new Promise((_, no) => setTimeout(no, 3000));
  e.respondWith(Promise.race([fresh, slow]).catch(async () => await (await caches.open(CACHE)).match(PAGE) || fresh));
});
