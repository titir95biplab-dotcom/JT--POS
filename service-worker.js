// Import Firebase libraries for Service Worker
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js');

// 1. Initialize Firebase — Juice Therapy Birati project
firebase.initializeApp({
    apiKey: "AIzaSyCbHeWurSgxdE1cYFvTGsoyzpK7PQ_1Z0o",
    authDomain: "jt-s-pos.firebaseapp.com",
    projectId: "jt-s-pos",
    storageBucket: "jt-s-pos.firebasestorage.app",
    messagingSenderId: "365172962139",
    appId: "1:365172962139:web:eaad048f98d2af1ff8207e"
});

// Where a tapped notification should open this outlet's app.
const APP_URL = "https://titir95biplab-dotcom.github.io/JT--POS/";

// 2. Initialize Messaging
const messaging = firebase.messaging();

// 3. Background Message Handler
messaging.onBackgroundMessage((payload) => {
  console.log('Received background message ', payload);
  const n = payload.notification || {};
  const notificationTitle = n.title;
  const notificationOptions = {
    body: n.body,
    icon: '/logo.png',
    badge: '/logo.png',
    image: n.image || undefined,
    // Same tag => a new broadcast replaces the previous one instead of stacking.
    tag: 'jt-broadcast',
    renotify: true,
    // Where a tap should take the customer. fcmOptions.link from the Cloud
    // Function lands here; APP_URL is the fallback.
    data: { url: (payload.fcmOptions && payload.fcmOptions.link) || APP_URL }
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Without this, tapping the notification does nothing. Focus an open tab if
// there is one, otherwise open the app.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || APP_URL;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.indexOf(APP_URL) === 0 && 'focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});


// ── PWA CACHING ──────────────────────────────────────────
// Bump CACHE_NAME on every deploy so installed devices pick up the new build.
const CACHE_NAME = 'jt-birati-pos-v96';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './logo.png',
  './logo-192.png',
  './logo-512.png',
  // the opening animation, login and customer app: on the phone already, so the app opens at once
  './cv2/boot.css', './cv2/boot.js', './cv2/cv2.css', './cv2/cv2.js', './cv2/track.js', './cv2/rider.js', './cv2/delivery.js', './cv2/bills.js', './cv2/stock.js', './cv2/stockui.js',
  './cv2/ai/cats/stk_burger.webp', './cv2/ai/cats/stk_juice.webp', './cv2/ai/cats/stk_pizza.webp', './cv2/ai/cats/stk_momo.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE.map((u) => new Request(u, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) return caches.delete(cache);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});
