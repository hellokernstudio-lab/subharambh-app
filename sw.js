const CACHE_NAME = 'subharambh-offline-v5';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match('./index.html'))
      )
  );
});

// --- Firebase Cloud Messaging (Pretty Background Push Notifications) ---
importScripts('https://www.gstatic.com/firebasejs/11.0.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCAdjHAnAAwD9uhxzuNvp_vRHGMvqq0UxI",
  authDomain: "subharambh-415eb.firebaseapp.com",
  projectId: "subharambh-415eb",
  storageBucket: "subharambh-415eb.firebasestorage.app",
  messagingSenderId: "375300208731",
  appId: "1:375300208731:web:f4e05359aae250d744277e"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'Shubhआरंभ 🪔';
  const options = {
    body: payload.notification?.body || 'Wedding planner mein naya update hai!',
    icon: './icon-192.png',
    badge: './icon-192.png',
    vibrate: [150, 80, 150],
    data: { url: payload.fcmOptions?.link || '/' },
    actions: [{ action: 'open_app', title: 'Open App' }]
  };
  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data?.url || '/'));
});
