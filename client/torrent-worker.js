import fileResponse from 'webtorrent-worker-server';

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const prefix = new URL('webtorrent/', self.registration.scope).pathname;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(prefix)) return;
  let path;
  try { path = decodeURIComponent(url.pathname.slice(prefix.length)); } catch { path = ''; }
  const internal = path === 'cancel/' || path === 'keepalive/';
  const media = /^[a-f\d]{40}\/.+\.(mp4|webm|ogv|ogg|m4v|mov|mkv|mp3|m4a|opus|wav|flac)$/i.test(path);
  // Never serve torrent HTML, JavaScript, directory listings or document navigations on our origin.
  if ((!internal && !media) || !['GET', 'HEAD'].includes(event.request.method) || ['document', 'iframe', 'script', 'worker', 'sharedworker', 'serviceworker'].includes(event.request.destination)) {
    event.respondWith(new Response('Not found', { status: 404 }));
    return;
  }
  event.respondWith(Promise.resolve(fileResponse(event)).then(response => {
    const headers = new Headers(response.headers);
    headers.set('Content-Security-Policy', "default-src 'none'; sandbox; frame-ancestors 'none'");
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Cache-Control', 'no-store');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }));
});
