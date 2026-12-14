// The build injects a digest for every file served by this installation.
declare const assets: Record<string,string>
declare const revision: string
const sw = self as unknown as ServiceWorkerGlobalScope
const scope = sw.registration.scope
const prefix = 'memelium:' + scope + ':'
const cacheName = prefix + revision
const urls = new Map(Object.entries(assets).map(([path,hash]) => [new URL(path,scope).href,hash]))

sw.addEventListener('install', event => {
  // One atomic addAll prevents activation with partial or mixed releases.
  const requests = Array.from(urls, ([url, integrity]) =>
    new Request(url, {cache:'reload', integrity}))
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)))
})

// Let existing tabs finish using the previous version before removing it.
sw.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
    }
    await sw.clients.claim()
  })())
})

sw.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  url.hash = ''
  const key = url.href === scope ? new URL('index.html',scope).href : url.href
  if (!urls.has(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    return await cache.match(key) ?? fetch(event.request)
  })())
})
