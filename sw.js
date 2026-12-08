"use strict";
/* Lya — service worker
   Cache les fichiers statiques pour un fonctionnement hors ligne.
   Les appels API (MyMemory, Overpass, jsPDF CDN) ne sont PAS cachés. */

const CACHE = "lya-v1";
const FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./i18n.js",
  "./mtc.js",
  "./herbo.js",
  "./app.js",
  "./manifest.json",
  "./icons/icon-192.svg",
  "./icons/icon-512.svg"
];

self.addEventListener("install", e=>{
  e.waitUntil(
    caches.open(CACHE).then(c=> c.addAll(FILES)).then(()=> self.skipWaiting())
  );
});

self.addEventListener("activate", e=>{
  e.waitUntil(
    caches.keys().then(keys=> Promise.all(
      keys.filter(k=> k !== CACHE).map(k=> caches.delete(k))
    )).then(()=> self.clients.claim())
  );
});

self.addEventListener("fetch", e=>{
  const url = new URL(e.request.url);
  // ne pas cacher les API externes
  if (url.hostname.includes("mymemory") ||
      url.hostname.includes("overpass") ||
      url.hostname.includes("cdnjs") ||
      url.hostname.includes("stripe") ||
      url.hostname.includes("tally")){
    return;
  }
  // sinon : cache-first, réseau en fallback
  e.respondWith(
    caches.match(e.request).then(cached=>{
      if (cached) return cached;
      return fetch(e.request).then(resp=>{
        if (resp && resp.status === 200 && e.request.method === "GET"){
          const clone = resp.clone();
          caches.open(CACHE).then(c=> c.put(e.request, clone));
        }
        return resp;
      }).catch(()=> caches.match("./index.html"));
    })
  );
});
