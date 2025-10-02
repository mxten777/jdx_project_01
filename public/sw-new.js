const CACHE_NAME = 'vibe-edu-v2.0.0';
const STATIC_CACHE = `${CACHE_NAME}-static`;
const DYNAMIC_CACHE = `${CACHE_NAME}-dynamic`;
const API_CACHE = `${CACHE_NAME}-api`;

// 캐시할 정적 자원들
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/images/baikal_logo.png',
  '/images/baikal_logo_trans.png',
  '/images/baikal_logo_white.png'
];

// 캐시 전략을 위한 라우트 매칭
const API_ROUTES = [
  /^https:\/\/firebase/,
  /^https:\/\/firestore/,
  /\/api\//
];

const STATIC_ROUTES = [
  /\.(?:css|js|png|jpg|jpeg|svg|ico|woff|woff2)$/,
  /^\/$/,
  /^\/dashboard/,
  /^\/quiz/,
  /^\/login/
];

// 설치 이벤트 - 정적 자원 캐시
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('[SW] Installation complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Installation failed:', error);
      })
  );
});

// 활성화 이벤트 - 오래된 캐시 정리
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && 
                cacheName !== DYNAMIC_CACHE && 
                cacheName !== API_CACHE) {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[SW] Activation complete');
        return self.clients.claim();
      })
  );
});

// 페치 이벤트 - 네트워크 요청 처리
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // API 요청 처리 (Network First)
  if (API_ROUTES.some(pattern => pattern.test(request.url))) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // 정적 자원 처리 (Cache First)
  if (STATIC_ROUTES.some(pattern => pattern.test(url.pathname))) {
    event.respondWith(handleStaticRequest(request));
    return;
  }

  // 기타 요청 처리 (Network First with fallback)
  event.respondWith(handleDynamicRequest(request));
});

// API 요청 처리 (Network First)
async function handleApiRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    // 성공적인 응답이면 캐시에 저장
    if (networkResponse.ok) {
      const cache = await caches.open(API_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed for API, trying cache:', request.url);
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // 오프라인 상태 응답
    return new Response(
      JSON.stringify({ 
        error: 'Offline', 
        message: '현재 오프라인 상태입니다. 네트워크 연결을 확인해주세요.' 
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// 정적 자원 처리 (Cache First)
async function handleStaticRequest(request) {
  const cachedResponse = await caches.match(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    
    // 동적 캐시에 저장
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Static resource failed:', request.url);
    
    // 오프라인 페이지 반환
    if (request.mode === 'navigate') {
      return caches.match('/offline.html');
    }
    
    return new Response('오프라인 상태입니다.', { status: 503 });
  }
}

// 동적 요청 처리 (Network First with fallback)
async function handleDynamicRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    // 성공적인 응답이면 동적 캐시에 저장
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      // 캐시 크기 제한 (50개)
      limitCacheSize(DYNAMIC_CACHE, 50);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // 네비게이션 요청이면 오프라인 페이지
    if (request.mode === 'navigate') {
      return caches.match('/offline.html');
    }
    
    return new Response('리소스를 사용할 수 없습니다.', { status: 404 });
  }
}

// 캐시 크기 제한 함수
async function limitCacheSize(cacheName, maxItems) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  
  if (keys.length > maxItems) {
    // 오래된 항목부터 삭제
    const deletePromises = keys
      .slice(0, keys.length - maxItems)
      .map(key => cache.delete(key));
    
    await Promise.all(deletePromises);
  }
}

// 백그라운드 동기화 (Push 알림용)
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  
  if (event.tag === 'sync-quiz-results') {
    event.waitUntil(syncQuizResults());
  }
});

// 퀴즈 결과 동기화
async function syncQuizResults() {
  try {
    // 로컬 스토리지에서 미동기화된 데이터 가져오기
    const clients = await self.clients.matchAll();
    
    clients.forEach(client => {
      client.postMessage({
        type: 'SYNC_QUIZ_RESULTS',
        message: '퀴즈 결과를 동기화합니다.'
      });
    });
  } catch (error) {
    console.error('[SW] Sync failed:', error);
  }
}

// Push 알림 처리
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : '새로운 알림이 있습니다.',
    icon: '/images/baikal_logo.png',
    badge: '/images/baikal_logo.png',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    },
    actions: [
      {
        action: 'view',
        title: '확인',
        icon: '/images/baikal_logo.png'
      },
      {
        action: 'close',
        title: '닫기'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('바이브 에듀', options)
  );
});

// 알림 클릭 처리
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'view') {
    event.waitUntil(
      self.clients.openWindow('/')
    );
  }
});

console.log('[SW] Service Worker loaded successfully');