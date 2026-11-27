/* Service worker do AUDIT: guarda só a "casca" (ícones e tela de abertura).
   O sistema em si sempre vem atualizado do Google Apps Script. */
const VERSAO = 'audit-casca-v2';
const ARQUIVOS = ['./', './index.html', './config.js', './manifest.webmanifest',
  './icones/icone-192.png', './icones/icone-512.png', './icones/selo.png', './icones/dtel.png', './icones/favicon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // Google: sempre direto
  // rede primeiro (pega mudanças de config.js na hora); sem internet, usa a cópia guardada
  e.respondWith(fetch(e.request).then((r) => {
    const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
});
