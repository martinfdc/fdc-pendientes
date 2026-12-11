const prefix = 'fdc-pendientes-pages-';
const version = prefix + '2';
const root = self.registration.scope;
const files = ['index.html','manifest.json','offline.js','icon-192.png','icon-512.png',
  'apple-touch-icon-152.png','apple-touch-icon-167.png','apple-touch-icon-180.png']
  .map(path => new URL(path, root).href);

async function verify(repair) {
  const cache = await caches.open(version);
  const valid = async url => {
    const response = await cache.match(url);
    return response?.ok && (await response.arrayBuffer()).byteLength > 0;
  };
  const result = await Promise.all(files.map(async url => {
    if (await valid(url)) return true;
    if (!repair) return false;
    await cache.add(new Request(url, {cache:'reload'}));
    return valid(url);
  }));
  return result.every(Boolean);
}
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version);
  await cache.addAll(files.map(url => new Request(url, {cache:'reload'})));
  if (!await verify(false)) throw Error('Caché incompleta');
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  for (const key of await caches.keys())
    if (key.startsWith(prefix) && key !== version) await caches.delete(key);
})()));
self.addEventListener('message', event => {
  if (event.data?.type !== 'check-fdc' || !event.ports[0]) return;
  event.waitUntil(verify(event.data.repair).catch(() => false)
    .then(ok => event.ports[0].postMessage(ok)));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = url.hash = '';
  const key = url.href === root ? files[0] : url.href;
  if (!files.includes(key)) return;
  event.respondWith((async () => {
    try {
      const cached = await caches.match(key, {cacheName:version});
      if (cached?.ok) return cached;
    } catch {}
    return fetch(event.request);
  })());
});
