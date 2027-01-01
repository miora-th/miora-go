// MIORA staff app: shows the notification and opens the right customer. The page itself (no customer data in it) is kept,
// so that the app opens at once; a newer version is fetched behind it.
const SHELL = 'miora-shell-4', FILES = ['./', 'config.js', 'auto.js', 'manifest.webmanifest', 'icon-180.png', 'p.woff2', ...['aura', 'daily-glow', 'frame-me', 'full-circle', 'little-win', 'madame', 'pure', 'self-crown', 'timeless', 'yes'].map((r) => 'rings/' + r + '.jpg')];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then((c) => Promise.all(FILES.map((f) => fetch(f, { cache: 'no-cache' }).then((r) => r.ok && c.put(f, r)).catch(() => {}))))); });
self.addEventListener('activate', (e) => e.waitUntil(Promise.all([self.clients.claim(), caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('miora-shell') && k !== SHELL).map((k) => caches.delete(k))))])));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const page = e.request.mode === 'navigate', key = page ? self.registration.scope : url.origin + url.pathname;
  const kept = caches.open(SHELL).then((c) => c.match(key));
  const newer = kept.then(async (k) => {
    const had = k && k.clone(), c = await caches.open(SHELL), res = await fetch(key, { cache: 'no-cache' }); if (!res.ok) return res;
    const text = page && had ? [await had.text(), await res.clone().text()] : null; await c.put(key, res.clone());
    if (text && text[0] !== text[1]) setTimeout(() => self.clients.matchAll({ type: 'window' }).then((all) => all.forEach((x) => x.postMessage({ newer: true }))), 1500);
    return res;
  });
  e.waitUntil(newer.catch(() => {}));
  e.respondWith(kept.then((k) => k || newer));
});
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
