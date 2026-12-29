/* 只負責手機通知，不快取網頁 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('日本資訊站', { body: '有新消息，點開看看', icon: 'img/icon-192.png', tag: 'jpi', renotify: true })));
self.addEventListener('notificationclick', e => { e.notification.close(); const u = new URL('./#msg', self.registration.scope).href; e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => { const c = l.find(x => x.url.startsWith(self.registration.scope) && !x.url.includes('/course/')); return c ? c.navigate(u).then(x => (x || c).focus()).catch(() => self.clients.openWindow(u)) : self.clients.openWindow(u); })); });
