/* Pocket Dev Studio 3.3.5-alpha — cache local assets only. */
const CACHE_NAME = 'pocket-dev-studio-v3.3.5-alpha';
const APP_ROOT = new URL('./', self.registration.scope).pathname;
const APP_FILES = ['./index.html','./404.html','./manifest.webmanifest','./css/app.css','./vendor/jszip.min.js','./js/pds-backup.js','./js/app.js','./assets/icons/icon.svg','./assets/icons/icon-192.png','./assets/icons/icon-512.png'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES))); self.skipWaiting(); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('pocket-dev-studio-') && key !== CACHE_NAME).map(key => caches.delete(key))))); self.clients.claim(); });
self.addEventListener('fetch', event => {
  const request=event.request; if(request.method!=='GET') return;
  const url=new URL(request.url); if(url.origin!==self.location.origin || !url.pathname.startsWith(APP_ROOT)) return;
  if(request.mode==='navigate' && url.pathname===APP_ROOT){event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put('./index.html',copy));}return response;}).catch(()=>caches.match('./index.html')));return;}
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;})));
});
