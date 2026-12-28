/* 탐험도감 — 오프라인 캐시 서비스 워커
   내장 도감·화면·글꼴·아이콘·사진은 기기에 저장하고, 실시간 백과 검색(위키백과·iNaturalist·PBDB·Commons·GBIF·번역)은 항상 네트워크로 직접 보냅니다.
   찾은 백과 카드·상세는 localStorage(biodex_wiki_search_v1 · biodex_wiki_detail_v1)에 캐시해 재검색 시 즉시 보여 줍니다. */
/* v1.1.0-r2 — 오타·유사 이름 검색 보정: 내장 71종 자모 유사도·초성·흔한 철자 교정 검색, 실시간 백과 검색의 철자 교정·검색 제안·opensearch 보강 */
const CACHE = 'biodex-v1.1.0-r2';
const MEDIA = 'biodex-media-v1';
const PRECACHE = [
  './',
  './index.html',
  './css/style.css',
  './js/data.js',
  './js/credits.js',
  './js/live.js',
  './js/app.js',
  './manifest.webmanifest',
  './assets/topo.svg',
  './assets/fonts/BusanDandiL.woff2',
  './assets/fonts/BusanDandiM.woff2',
  './assets/fonts/BusanDandiB.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './assets/photos/cheetah.jpg',
  './assets/photos/trex.jpg',
  './assets/photos/bluewhale.jpg',
  './assets/photos/kabuto.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(PRECACHE.map((url) =>
        fetch(new Request(url, { cache: 'reload' })).then((res) => {
          if (res && res.status === 200) return cache.put(url, res);
        }).catch(() => {})
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== MEDIA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 실시간 외부 API·이미지는 서비스 워커를 거치지 않고 그대로 네트워크로
  if (url.origin !== self.location.origin) return;

  // 페이지 이동 요청: 네트워크 우선, 실패하면 캐시된 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // 사진은 용량이 커서 미디어 캐시에 따로 쌓아 두고 버전이 바뀌어도 재사용
  const isPhoto = url.pathname.indexOf('/assets/photos/') >= 0;
  if (isPhoto) {
    event.respondWith(
      caches.open(MEDIA).then((cache) => cache.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.status === 200) cache.put(req, res.clone()).catch(() => {});
          return res;
        });
      }))
    );
    return;
  }

  // 화면·스크립트·글꼴·아이콘: 캐시 우선
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
