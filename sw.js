const prefix = 'fdc-pendientes-pages-';
const version = prefix + '4';
const root = self.registration.scope;
const files = ['index.html','manifest.json','offline.js','terraces.js','icon-192.png','icon-512.png',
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
  const oldKeys = (await caches.keys()).filter(key => key !== version &&
    (key.startsWith(prefix) || /^fdc-pendientes-v\d+$/.test(key)));
  const windows = oldKeys.length ? await self.clients.matchAll({type:'window', includeUncontrolled:true}) : [];
  await self.clients.claim();
  for (const key of oldKeys) await caches.delete(key);
  // Legacy pages only verify caches on controllerchange; refresh them once.
  // Do not await navigation inside activate: its fetch waits for activation.
  windows.forEach(client => {
    const url = new URL(client.url);
    url.search = url.hash = '';
    if (url.href === root || url.href === files[0]) client.navigate(client.url).catch(() => {});
  });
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

