"use strict";

const CACHE_NAME = "pixel-forge-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./catalogo.html",
  "./producto.html",
  "./carrito.html",
  "./contacto.html",
  "./404.html",
  "./manifest.json",
  "./css/variables.css",
  "./css/base.css",
  "./css/components.css",
  "./css/pages.css",
  "./js/main.js",
  "./js/inicio.js",
  "./js/catalogo.js",
  "./js/producto.js",
  "./js/carrito.js",
  "./js/contacto.js",
  "./data/productos.json",
  "./img/p1.svg",
  "./img/p2.svg",
  "./img/p3.svg",
  "./img/p4.svg",
  "./img/p5.svg",
  "./img/p6.svg",
  "./img/p7.svg",
  "./img/p8.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("pixel-forge-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => response)
        .catch(async () => {
          const cachedPage = await caches.match(request, { ignoreSearch: true });
          if (cachedPage) return cachedPage;
          return caches.match(new URL("./404.html", self.registration.scope).href);
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true })
      .then((cachedResponse) => cachedResponse || fetch(request))
  );
});
