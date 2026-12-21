const CACHE_VERSION = 't7a-push-v9';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (_) { try { data = { body: event.data ? event.data.text() : '' }; } catch (_) {} }
  event.waitUntil(self.registration.showNotification(data.title || 'Painel T7A', {
    body: data.body || data.message || 'Você tem uma nova atualização.',
    icon: data.icon || '/apple-touch-icon.png',
    badge: data.badge || '/apple-touch-icon.png',
    data: { url: data.url || data.link || '/', ...((data.data && typeof data.data === 'object') ? data.data : {}) },
    tag: data.tag || undefined,
    renotify: Boolean(data.renotify),
    vibrate: [120,60,120]
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/';
  event.waitUntil((async()=>{
    const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    for (const client of windows) {
      try { if ('navigate' in client) await client.navigate(targetUrl); } catch (_) {}
      if ('focus' in client) return client.focus();
    }
    if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
  })());
});

