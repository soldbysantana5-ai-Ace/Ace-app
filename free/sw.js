// Cache only this edition's public files. Model storage is managed by wllama.
const prefix = 'ace-free-' + new URL(self.registration.scope).pathname + '-';
const name = prefix + 'v1';
const url = path => new URL(path, self.registration.scope).href;
const shell = ['./','./index.html','./app.js','./style.css','./engine.js','./vendor/index.min.js',
  './manifest.webmanifest','./ace.webp','./icon-180.png','./icon-192.png','./icon-512.png'].map(url);
const wasm = ['./vendor/wllama.wasm', './vendor/compat.wasm'].map(url);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(shell)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== name) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || (!shell.includes(request.url) && !wasm.includes(request.url))) return;
  event.respondWith((async () => {
    const cache = await caches.open(name);
    const saved = await cache.match(request);
    if (saved) return saved;
    const response = await fetch(request);
    if (response.ok && !response.redirected) await cache.put(request, response.clone()).catch(() => {});
    return response;
  })());
});
