# 🚀 배포 가이드

바이브 에듀 플랫폼을 운영 환경에 배포하는 방법을 단계별로 설명합니다.

## 📋 사전 준비사항

### 1. 계정 및 서비스 준비

- [ ] **Firebase 프로젝트** 생성 및 설정
- [ ] **Vercel 계정** 생성 (GitHub 연동 권장)
- [ ] **도메인** 준비 (선택사항)
- [ ] **SSL 인증서** 설정

### 2. 환경 변수 설정

운영 환경에서 사용할 환경 변수들을 준비합니다:

```env
# Firebase 운영 환경 설정
VITE_FIREBASE_API_KEY=your_production_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_production_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# WebSocket 운영 서버
VITE_WEBSOCKET_URL=wss://your-websocket-server.com

# 기타 설정
VITE_APP_ENV=production
VITE_API_BASE_URL=https://api.vibeedu.com
```

## 🔥 Firebase 설정

### 1. Firebase 프로젝트 생성

```bash
# Firebase CLI 설치
npm install -g firebase-tools

# Firebase 로그인
firebase login

# 프로젝트 초기화
firebase init
```

### 2. Firestore 보안 규칙 설정

`firestore.rules` 파일을 수정하여 보안 규칙을 설정합니다:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 사용자 데이터 접근 규칙
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // 퀴즈 데이터 읽기 규칙
    match /quizzes/{quizId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.token.admin == true;
    }
    
    // 학습 진도 데이터
    match /progress/{userId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == userId;
    }
  }
}
```

### 3. Firebase Hosting (선택사항)

Firebase Hosting을 사용하는 경우:

```bash
# Hosting 초기화
firebase init hosting

# 빌드 및 배포
npm run build
firebase deploy --only hosting
```

## ▲ Vercel 배포

### 1. GitHub 저장소 연결

1. GitHub에 프로젝트를 푸시합니다
2. [Vercel Dashboard](https://vercel.com/dashboard)에 접속
3. "New Project" 클릭
4. GitHub 저장소 선택 및 연결

### 2. 환경 변수 설정

Vercel Dashboard에서 환경 변수를 설정합니다:

1. **Project Settings** → **Environment Variables**
2. 운영 환경 변수들을 하나씩 추가
3. **Production**, **Preview**, **Development** 환경별로 설정

### 3. 빌드 설정

`vercel.json` 파일을 프로젝트 루트에 생성:

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "functions": {
    "app/api/**/*.ts": {
      "runtime": "nodejs18.x"
    }
  },
  "headers": [
    {
      "source": "/service-worker.js",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        }
      ]
    },
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/((?!api/).*)",
      "destination": "/index.html"
    }
  ]
}
```

### 4. 배포 실행

```bash
# Vercel CLI 설치
npm install -g vercel

# 로컬에서 배포
vercel

# 프로덕션 배포
vercel --prod
```

## 🔧 성능 최적화

### 1. 빌드 최적화

`vite.config.ts` 설정을 운영 환경에 최적화:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { splitVendorChunkPlugin } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    splitVendorChunkPlugin()
  ],
  build: {
    // 번들 분석을 위한 설정
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          'chart-vendor': ['chart.js', 'react-chartjs-2'],
          'router-vendor': ['react-router-dom']
        }
      }
    },
    // 압축 최적화
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    // 청크 크기 경고 임계값
    chunkSizeWarningLimit: 1000
  },
  // 프로덕션에서 소스맵 비활성화
  define: {
    __DEV__: false
  }
});
```

### 2. 이미지 최적화

```bash
# 이미지 최적화 도구 설치
npm install -D @squoosh/lib

# 이미지 압축 스크립트 실행
npm run optimize-images
```

### 3. PWA 최적화

Service Worker 캐시 전략을 최적화합니다:

```javascript
// public/sw.js
const CACHE_NAME = 'vibe-edu-v2.0.0';
const STATIC_CACHE_URLS = [
  '/',
  '/static/js/main.js',
  '/static/css/main.css',
  '/manifest.json'
];

// 캐시 우선 전략
self.addEventListener('fetch', (event) => {
  if (event.request.destination === 'image') {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request).then((fetchResponse) => {
          const responseClone = fetchResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
          return fetchResponse;
        });
      })
    );
  }
});
```

## 🌐 도메인 및 SSL 설정

### 1. 커스텀 도메인 연결

Vercel에서 커스텀 도메인을 설정합니다:

1. **Project Settings** → **Domains**
2. 도메인 추가 (예: `app.vibeedu.com`)
3. DNS 설정 업데이트
4. SSL 인증서 자동 발급 확인

### 2. DNS 설정

도메인 제공업체에서 다음 레코드를 추가:

```
Type: CNAME
Name: app (또는 @)
Value: cname.vercel-dns.com
```

### 3. 리다이렉트 설정

`www`에서 비-`www`로 리다이렉트 설정:

```json
// vercel.json
{
  "redirects": [
    {
      "source": "https://www.vibeedu.com/:path*",
      "destination": "https://vibeedu.com/:path*",
      "permanent": true
    }
  ]
}
```

## 📊 모니터링 설정

### 1. Vercel Analytics

```bash
# Vercel Analytics 설치
npm install @vercel/analytics
```

```tsx
// src/main.tsx
import { Analytics } from '@vercel/analytics/react';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <Analytics />
  </React.StrictMode>
);
```

### 2. 성능 모니터링

```typescript
// src/utils/monitoring.ts
export function reportWebVitals(metric: any) {
  // Vercel Analytics로 전송
  if (typeof window !== 'undefined' && window.va) {
    window.va('track', 'Web Vital', {
      name: metric.name,
      value: metric.value,
      rating: metric.rating
    });
  }
}
```

### 3. 오류 추적

```typescript
// src/utils/errorTracking.ts
export function reportError(error: Error, errorInfo?: any) {
  console.error('Application Error:', error, errorInfo);
  
  // 운영 환경에서는 외부 서비스로 전송
  if (import.meta.env.PROD) {
    // Sentry, LogRocket 등으로 전송
    fetch('/api/log-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      })
    });
  }
}
```

## 🔐 보안 설정

### 1. 보안 헤더 설정

```json
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=31536000; includeSubDomains"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://firestore.googleapis.com wss:;"
        }
      ]
    }
  ]
}
```

### 2. Firebase 보안 설정

```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // IP 기반 접근 제한 (필요시)
    match /{document=**} {
      allow read, write: if request.auth != null && 
        request.auth.token.email_verified == true;
    }
  }
}
```

## 🚀 배포 체크리스트

배포 전 다음 항목들을 확인하세요:

### 기능 테스트
- [ ] 로그인/로그아웃 기능
- [ ] 문제 풀이 기능
- [ ] 대시보드 차트 표시
- [ ] 실시간 채팅 기능
- [ ] 다크모드 전환
- [ ] PWA 설치 프롬프트

### 성능 테스트
- [ ] Lighthouse 점수 (90점 이상)
- [ ] Core Web Vitals 확인
- [ ] 모바일 반응형 확인
- [ ] 이미지 로딩 최적화

### 보안 테스트
- [ ] 환경 변수 노출 확인
- [ ] API 엔드포인트 보안
- [ ] Firebase 규칙 테스트
- [ ] XSS/CSRF 방어 확인

### SEO & 접근성
- [ ] 메타 태그 설정
- [ ] 구조화된 데이터
- [ ] Alt 텍스트 설정
- [ ] 키보드 네비게이션

## 🔄 CI/CD 파이프라인

### GitHub Actions 설정

`.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm run test
    
    - name: Build project
      run: npm run build
      env:
        VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
        VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
        VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
    
    - name: Deploy to Vercel
      uses: vercel/action@v1
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
        vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

## 📈 배포 후 모니터링

### 1. 실시간 모니터링

- Vercel 대시보드에서 트래픽 모니터링
- Firebase 콘솔에서 사용자 활동 추적
- 에러 로그 정기적 확인

### 2. 성능 모니터링

- Core Web Vitals 주간 리포트
- Bundle size 변화 추적
- API 응답 시간 모니터링

### 3. 사용자 피드백

- 사용자 만족도 조사
- 기능 사용 통계 분석
- A/B 테스트 결과 검토

---

이 가이드를 따라 바이브 에듀 플랫폼을 안전하고 효율적으로 배포할 수 있습니다. 문제가 발생하면 로그를 확인하고 롤백 계획을 준비해 두세요.