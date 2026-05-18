// Service Worker for Fuel Log PWA
const CACHE_NAME = 'fuel-log-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-72.png',
  '/icons/icon-96.png',
  '/icons/icon-128.png',
  '/icons/icon-144.png',
  '/icons/icon-152.png',
  '/icons/icon-192.png',
  '/icons/icon-384.png',
  '/icons/icon-512.png'
];

// Install: Cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => {
      return self.skipWaiting();
    })
  );
});

// Activate: Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Fetch: Cache-first strategy for static, network-first for API
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Google APIs: Network only with background sync fallback
  if (url.hostname.includes('googleapis.com') || url.hostname.includes('google.com')) {
    event.respondWith(
      fetch(request).catch(() => {
        // Queue for background sync if it's a Sheets write
        if (request.method === 'PUT' || request.method === 'POST') {
          queueForSync(request);
        }
        return new Response(JSON.stringify({ error: 'offline' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  // Static assets: Cache first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        // Cache new static assets
        if (request.method === 'GET' && 
            (response.status === 200) &&
            (request.destination === 'image' || 
             request.destination === 'script' || 
             request.destination === 'style' ||
             url.pathname.endsWith('.html') ||
             url.pathname.endsWith('.json'))) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      }).catch(() => {
        // Offline fallback for navigation
        if (request.mode === 'navigate') {
          return caches.match('/index.html');
        }
        return new Response('Offline', { status: 503 });
      });
    })
  );
});

// Background Sync: Queue failed API calls
let syncQueue = [];

function queueForSync(request) {
  request.clone().text().then((body) => {
    syncQueue.push({
      url: request.url,
      method: request.method,
      headers: Array.from(request.headers.entries()),
      body: body,
      timestamp: Date.now()
    });
    // Store in IndexedDB for persistence
    saveToIndexedDB('syncQueue', syncQueue);
  });
}

// Process sync queue when back online
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-sheets') {
    event.waitUntil(processSyncQueue());
  }
});

async function processSyncQueue() {
  const queue = await getFromIndexedDB('syncQueue') || [];
  const failed = [];

  for (const item of queue) {
    try {
      const headers = new Headers();
      item.headers.forEach(([k, v]) => headers.set(k, v));

      const response = await fetch(item.url, {
        method: item.method,
        headers: headers,
        body: item.body
      });

      if (!response.ok) throw new Error('Sync failed: ' + response.status);
    } catch (e) {
      failed.push(item);
    }
  }

  syncQueue = failed;
  await saveToIndexedDB('syncQueue', failed);

  // Notify clients
  const clients = await self.clients.matchAll();
  clients.forEach(client => {
    client.postMessage({
      type: 'SYNC_COMPLETE',
      synced: queue.length - failed.length,
      failed: failed.length
    });
  });
}

// IndexedDB helpers
function saveToIndexedDB(store, data) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('FuelLogDB', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(store)) {
        db.createObjectStore(store, { keyPath: 'id', autoIncrement: true });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(store, 'readwrite');
      const objectStore = tx.objectStore(store);
      objectStore.clear();
      if (Array.isArray(data)) {
        data.forEach(item => objectStore.add({ data: item }));
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    };
    request.onerror = () => reject(request.error);
  });
}

function getFromIndexedDB(store) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('FuelLogDB', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(store)) {
        db.createObjectStore(store, { keyPath: 'id', autoIncrement: true });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(store, 'readonly');
      const objectStore = tx.objectStore(store);
      const getAll = objectStore.getAll();
      getAll.onsuccess = () => {
        resolve(getAll.result.map(r => r.data));
      };
      getAll.onerror = () => reject(getAll.error);
    };
    request.onerror = () => reject(request.error);
  });
}

// Push notifications for sync status (optional)
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || 'Fuel Log', {
      body: data.body || 'Sync complete',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-72.png',
      tag: 'fuel-log-sync'
    })
  );
});
