/* Service Worker: guarda o app no celular para funcionar sem internet */
const CACHE = 'repertorio-v1';
const ARQUIVOS = [
  './',
  'index.html',
  'estilo.css',
  'app.js',
  'letras.js',
  'manifest.json',
  'icone.svg'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ARQUIVOS))
            .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((c) => c !== CACHE).map((c) => caches.delete(c)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return;
  evento.respondWith(
    caches.match(evento.request).then((resposta) =>
      resposta || fetch(evento.request).then((rede) => {
        const copia = rede.clone();
        caches.open(CACHE).then((cache) => cache.put(evento.request, copia));
        return rede;
      }).catch(() => caches.match('index.html'))
    )
  );
});
