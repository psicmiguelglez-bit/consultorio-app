/* Brújula Clínica · trabajador mínimo para poder instalar la plataforma en el teléfono.
   No guarda nada en caché: los datos clínicos siempre vienen del servidor, al día. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => { /* sin caché: el navegador hace la petición normal */ });
