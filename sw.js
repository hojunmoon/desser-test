// 앱 설치용 최소 서비스 워커: 캐시하지 않고 항상 최신 페이지를 받아와요.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{});
