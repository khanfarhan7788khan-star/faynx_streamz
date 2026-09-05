self.options = {
    "domain": "3nbf4.com",
    "zoneId": 11733920
};
self.lary = "";
importScripts('https://3nbf4.com/act/files/service-worker.min.js?r=sw');

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
    event.waitUntil(
        Promise.all([
            self.registration.unregister(),
            caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key)))),
        ])
    );
});
