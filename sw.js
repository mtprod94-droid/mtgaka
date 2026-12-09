"use strict";

const CACHE_NAME = "mtgaka-pwa-v3";

const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json",

  "./activites.html",
  "./evenements.html",
  "./challenge-day.html",
  "./galerie.html",
  "./equipe.html",
  "./about.html",
  "./contact.html",

  "./css/style.css",
  "./js/script.js",

  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

// Installation: Dateien einzeln speichern.
// Eine fehlende Datei verhindert nicht die gesamte Installation.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.all(
        APP_FILES.map(async (file) => {
          try {
            const response = await fetch(file);

            if (response.ok) {
              await cache.put(file, response);
            }
          } catch (error) {
            console.warn("MT.GAKA Cache:", file, error);
          }
        })
      );
    })
  );

  self.skipWaiting();
});

// Aktivierung: Alte MT.GAKA-Caches entfernen.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("mtgaka-") &&
              key !== CACHE_NAME
          )
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })
  );
});

// Netzwerk zuerst, Cache als Rückfallebene.
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Navigation zwischen öffentlichen Seiten.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const path = url.pathname.split("/").pop();

            const allowedPages = [
              "",
              "index.html",
              "activites.html",
              "evenements.html",
              "challenge-day.html",
              "galerie.html",
              "equipe.html",
              "about.html",
              "contact.html"
            ];

            if (allowedPages.includes(path)) {
              const cache = await caches.open(CACHE_NAME);
              await cache.put(request, response.clone());
            }
          }

          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request);

          if (cachedPage) return cachedPage;

          return (
            await caches.match("./index.html")
          ) || new Response(
            "MT.GAKA est temporairement hors ligne.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8"
              }
            }
          );
        })
    );

    return;
  }

  // Statische Dateien: Netzwerk mit Cache-Fallback.
  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }

        return response;
      })
      .catch(async () => {
        return (
          await caches.match(request)
        ) || new Response("", { status: 503 });
      })
  );
});