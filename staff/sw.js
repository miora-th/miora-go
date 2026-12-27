// MIORA staff app: shows the notification and opens the right customer. Nothing is stored for offline use: customer data stays with the shop's program.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let n = {}; try { n = e.data.json().notification || {}; } catch (x) { /* shown anyway: iOS cuts off apps that stay silent */ }
  e.waitUntil(Promise.all([
    self.registration.showNotification(n.title || 'MIORA', { body: n.body || '', tag: n.tag || 'miora', renotify: true, lang: n.lang, icon: 'icon-180.png', data: { url: n.navigate || './' } }),
    n.app_badge && self.navigator.setAppBadge ? self.navigator.setAppBadge(n.app_badge).catch(() => {}) : null,
    self.clients.matchAll({ type: 'window' }).then((all) => all.forEach((c) => c.postMessage({ fresh: true }))),
  ]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data || {}).url || './', self.registration.scope), user = url.searchParams.get('u') || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
    const c = all.find((x) => x.url.startsWith(self.registration.scope));
    if (!c) return self.clients.openWindow(url.origin === self.location.origin ? url.href : './');
    c.postMessage({ open: user }); return c.focus();
  }));
});
