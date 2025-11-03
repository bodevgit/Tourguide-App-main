const CACHE_NAME = 'Tourguide-App-Cache-v11';
const DATA_CACHE_NAME = 'Tourguide-App-Data-Cache-v1';
// De lijst met bestanden die de app nodig heeft om offline te werken.
// De lijst met bestanden die de app nodig heeft om offline te werken.
const urlsToCache = [
    // HTML under /pages/
    'pages/index.html',
    'pages/login.html',
    'pages/register.html',
    'pages/profiel.html',
    'pages/settings.html',
    'pages/weer.html',
    'pages/Wandeltochten/wandeltochtenLijst.html',
    'pages/Wandeltochten/wandeltochtenSpecifiek.html',
    'pages/Wandeltochten/wandeltochtGestart.html',
    'pages/Wandeltochten/wandeltochtInformatie.html',
    'pages/notifications.html',

    // JS
    'js/app.js',
    'js/script.js',
    'js/notifications.js',
    'sw.js',
    'language/language.js',
    'js/weather.js',
    'js/firebase-config.js',

    // Manifest / icons
    'manifest.json',
    'icons/icon.png',
    'icons/icon-192x192.png',
    'icons/icon-512x512.png',

    // CSS
    'css/index.css',
    'css/login.css',
    'css/profiel.css',
    'css/settings.css',
    'css/wandeltochtenLijst.css',
    'css/wandeltochtenSpecifiek.css',
    'css/wandeltochtGestart.css',
    'css/wandeltochtInformatie.css',
    'css/weer.css',

    // Images
    'img/foto.png',
    'img/kaart.png',
    'img/wandelaars.png',
    'img/erasmusbrug/erasmusbrug_1.png',
    'img/erasmusbrug/erasmusbrug_2.png',
    'img/euromast/euromast_1.png',
    'img/euromast/euromast_2.png',
    'img/rotterdamCentraal/rotterdamCentraal_1.jpeg',
    'img/rotterdamCentraal/rotterdamCentraal_2.jpeg'
];


// Stap 1: Installatie - Cache de app shell
self.addEventListener('install', event => {
    console.log('Service Worker: Installatie...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Service Worker: Bestanden worden gecached');
                return cache.addAll(urlsToCache);
            })
    );
    self.skipWaiting();
});

// Stap 2: Activatie - Ruim oude caches op
self.addEventListener('activate', event => {
    console.log('Service Worker: Activatie...');
    event.waitUntil(
        Promise.all([
            // Verwijder oude caches
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== CACHE_NAME && cacheName !== DATA_CACHE_NAME) {
                            console.log('Service Worker: Oude cache verwijderd:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            // Forceer alle clients om te refreshen
            self.clients.matchAll().then(clients => {
                clients.forEach(client => {
                    client.postMessage({
                        type: 'CACHE_UPDATED',
                        message: 'Cache is bijgewerkt, pagina wordt ververst...'
                    });
                });
            })
        ])
    );
    self.clients.claim();
});

// Stap 3: Fetch - Onderschep netwerkverzoeken
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    
    // Speciale behandeling voor externe API calls (weather API, Firebase, etc.)
    if (!url.origin.includes('localhost') && !url.origin.includes('127.0.0.1')) {
        // Cache externe API responses voor offline gebruik
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    // Cache alleen succesvolle responses
                    if (response.ok) {
                        const responseClone = response.clone();
                        caches.open(DATA_CACHE_NAME).then(cache => {
                            // Cache API response met timestamp
                            const cacheKey = event.request.url + '?cached=' + Date.now();
                            cache.put(event.request, responseClone);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Als netwerk faalt, probeer gecachte versie
                    return caches.open(DATA_CACHE_NAME).then(cache => {
                        return cache.match(event.request).then(cachedResponse => {
                            if (cachedResponse) {
                                console.log('Service Worker: Offline data gebruikt voor:', event.request.url);
                                return cachedResponse;
                            }
                            // Als geen cache beschikbaar, return offline fallback
                            return new Response(JSON.stringify({
                                error: 'Offline',
                                message: 'Geen internetverbinding. Probeer later opnieuw.',
                                cached: false
                            }), {
                                status: 503,
                                statusText: 'Service Unavailable',
                                headers: { 'Content-Type': 'application/json' }
                            });
                        });
                    });
                })
        );
        return;
    }
    
    // Voor HTML, CSS, JS bestanden: network-first strategie voor actuele data
    if (event.request.destination === 'document' || 
        event.request.url.endsWith('.html') ||
        event.request.url.endsWith('.css') ||
        event.request.url.endsWith('.js')) {
        
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    // Als netwerk succesvol is, update cache en return response
                    if (response.ok) {
                        const responseClone = response.clone();
                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(event.request, responseClone);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Als netwerk faalt, probeer cache
                    return caches.match(event.request);
                })
        );
    } else {
        // Voor afbeeldingen en andere statische bestanden: cache-first met stale-while-revalidate
        event.respondWith(
            caches.match(event.request)
                .then(cachedResponse => {
                    // Return cached versie direct
                    if (cachedResponse) {
                        // Probeer in achtergrond te updaten (stale-while-revalidate)
                        fetch(event.request).then(response => {
                            if (response.ok) {
                                caches.open(CACHE_NAME).then(cache => {
                                    cache.put(event.request, response);
                                });
                            }
                        }).catch(() => {
                            // Negeer netwerk fouten voor achtergrond updates
                        });
                        return cachedResponse;
                    }
                    
                    // Als niet in cache, haal op van netwerk
                    return fetch(event.request).then(response => {
                        if (response.ok) {
                            const responseClone = response.clone();
                            caches.open(CACHE_NAME).then(cache => {
                                cache.put(event.request, responseClone);
                            });
                        }
                        return response;
                    });
                })
        );
    }
});
