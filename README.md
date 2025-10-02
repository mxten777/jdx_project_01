# 🎓 바이브 에듀 (Vibe Edu) - 정보처리기사 학습 플랫폼

> 차## 🚀 시작하기

### 1. 저장소 클론 및 의존성 설치

```bash
git clone https://github.com/your-username/jdx_project_01.git
cd jdx_project_01
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 변수들을 설정하세요:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_WEBSOCKET_URL=your_websocket_url
```

### 3. 개발 서버 실행

```bash
npm run dev
```

개발 서버가 `http://localhost:5173`에서 실행됩니다.

### 4. 프로덕션 빌드

```bash
npm run build
npm run preview
```교육 플랫폼으로 실시간 협업, 고급 분석, 개인화 학습을 제공합니다.

## 🚀 프로젝트 개요

바이브 에듀는 정보처리기사 자격증 준비를 위한 종합적인 학습 플랫폼입니다. 현대적인 웹 기술과 기업급 기능을 결합하여 효과적이고 매력적인 학습 경험을 제공합니다.

### ✨ 핵심 특징

- 🎨 **현대적 UI/UX**: Pretendard 타이포그래피와 WCAG 2.1 AA 준수 디자인
- 📊 **고급 분석**: Chart.js 기반 실시간 학습 분석 및 성과 추적
- 🤝 **실시간 협업**: WebSocket 기반 동시 학습 및 채팅 시스템
- 🌙 **다크모드**: 시스템 환경설정 연동 테마 전환
- 📱 **PWA 지원**: 모바일 앱과 같은 사용자 경험
- ⚡ **고성능**: 코드 스플리팅과 최적화된 번들링 (27개 청크)
- 🧪 **A/B 테스팅**: 사용자 경험 최적화를 위한 실험 프레임워크

## � 기술 스택

### 프론트엔드
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 7.1.8
- **Styling**: Tailwind CSS 3.x
- **Animations**: Framer Motion
- **State Management**: React Context API
- **Charts**: Chart.js + React Chart.js

### 백엔드 & 인프라
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Real-time**: WebSocket (Socket.io)
- **Deployment**: Vercel (준비 완료)
- **PWA**: Service Worker v2.0.0

### 핵심 기능
- **실시간 협업**: WebSocket 기반 동시 학습 시스템
- **고급 분석**: 7가지 차트 타입과 실시간 데이터 시각화
- **다크모드**: 시스템 환경설정 연동 자동 테마 전환
- **A/B 테스팅**: 5개 활성 실험으로 UX 최적화
- **개인화**: 사용자별 맞춤 대시보드
- **관리자 패널**: 종합적인 시스템 관리 기능

## 🚀 빠른 시작

### 1. 환경 설정

\`\`\`bash
# 프로젝트 클론 후
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일에 Firebase 및 결제 API 키 입력
\`\`\`

### 2. Firebase 설정

\`\`\`bash
# Firebase CLI 설치
npm install -g firebase-tools

## 📁 프로젝트 구조

```
jdx_project_01/
├── public/                     # 정적 파일
│   ├── icons/                 # PWA 아이콘
│   ├── sw.js                  # Service Worker
│   └── manifest.json          # PWA 매니페스트
├── src/
│   ├── components/            # 재사용 가능한 컴포넌트
│   │   ├── ui/               # 기본 UI 컴포넌트
│   │   ├── layout/           # 레이아웃 컴포넌트
│   │   └── features/         # 기능별 컴포넌트
│   ├── contexts/             # React Context 상태 관리
│   │   ├── AuthContext.tsx   # 인증 상태
│   │   ├── ThemeContext.tsx  # 테마 관리
│   │   ├── RealtimeContext.tsx # 실시간 기능
│   │   └── ABTestContext.tsx # A/B 테스팅
│   ├── pages/                # 페이지 컴포넌트
│   │   ├── HomePage.tsx      # 메인 대시보드
│   │   ├── QuizPage.tsx      # 문제 풀이
│   │   ├── AdminPage.tsx     # 관리자 패널
│   │   └── PersonalizedPage.tsx # 개인화 대시보드
│   ├── hooks/                # 커스텀 훅
│   ├── utils/                # 유틸리티 함수
│   ├── types/                # TypeScript 타입 정의
│   └── styles/               # 글로벌 스타일
├── docs/                     # 프로젝트 문서
└── .github/                  # GitHub 설정
```

## 📋 주요 기능

### 🎯 학습 기능
- **문제 풀이**: 정보처리기사 기출문제 및 모의고사
- **진도 관리**: 개인별 학습 진도 추적
- **성과 분석**: 상세한 학습 분석 리포트
- **오답노트**: 틀린 문제 복습 시스템

### 🤝 협업 기능
- **실시간 채팅**: 학습 그룹별 채팅
- **동시 학습**: 함께 문제 풀이
- **커서 추적**: 실시간 사용자 위치 표시
- **스터디룸**: 가상 학습 공간

### 📊 분석 대시보드
- **학습 통계**: 일별/주별/월별 학습 현황
- **성과 지표**: 정답률, 학습 시간, 진도율
- **비교 분석**: 다른 학습자와 성과 비교
- **예측 모델**: AI 기반 합격 가능성 예측

### 🔧 관리자 기능
- **사용자 관리**: 계정 및 권한 관리
- **콘텐츠 관리**: 문제 등록 및 수정
- **시스템 모니터링**: 서버 상태 및 성능 추적
- **분석 리포트**: 전체 사용자 통계

## 🎨 디자인 시스템

### 타이포그래피
- **Primary Font**: Pretendard Variable
- **Fallback**: -apple-system, BlinkMacSystemFont, 맑은 고딕

### 컬러 팔레트 (WCAG 2.1 AA 준수)
```css
/* Primary Colors */
--primary-50: #eff6ff
--primary-500: #3b82f6
--primary-900: #1e3a8a

/* Semantic Colors */
--success: #10b981
--warning: #f59e0b
--error: #ef4444
--info: #06b6d4
```

## � 성능 최적화

### 번들 최적화
- **Code Splitting**: 27개 청크로 분할
- **Tree Shaking**: 미사용 코드 제거
- **Compression**: Gzip/Brotli 압축
- **Bundle Size**: 76.94kB (gzipped)

### 로딩 성능
- **Lazy Loading**: 컴포넌트 지연 로딩
- **Image Optimization**: WebP 포맷 지원
- **Preloading**: 중요 리소스 우선 로딩

### 런타임 성능
- **Virtual Scrolling**: 대용량 리스트 최적화
- **Debouncing**: 검색 입력 최적화
- **Memoization**: React.memo, useMemo 활용

## 🚀 배포

### Vercel 배포
```bash
npm run build
vercel --prod
```

### 환경별 설정
- **Development**: 로컬 개발 환경
- **Staging**: 테스트 환경  
- **Production**: 운영 환경

## 🔑 환경 변수

```env
# Firebase 설정
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_WEBSOCKET_URL=ws://localhost:3001
```

## 📦 주요 패키지

### 프론트엔드
- `react` + `react-dom` - React 라이브러리
- `react-router-dom` - 라우팅  
- `firebase` - Firebase SDK
- `tailwindcss` - CSS 프레임워크
- `framer-motion` - 애니메이션
- `chart.js` + `react-chartjs-2` - 차트 라이브러리
- `lucide-react` - 아이콘

### 개발 도구
- `typescript` - 타입스크립트
- `vite` - 빌드 도구
- `eslint` - 코드 품질
- `@types/node` - Node.js 타입 정의

## 🔒 보안

### 인증 & 인가
- **Firebase Auth**: 안전한 사용자 인증
- **JWT Tokens**: 세션 관리
- **Role-based Access**: 역할 기반 권한 제어

### 데이터 보호
- **Input Validation**: 클라이언트/서버 양쪽 검증
- **XSS Prevention**: 콘텐츠 새니타이제이션
- **CSRF Protection**: 토큰 기반 보호

## � PWA 기능

### 오프라인 지원
- **Service Worker**: 캐시 전략 구현
- **Offline Fallback**: 네트워크 끊김 대응
- **Background Sync**: 연결 복구 시 동기화

### 네이티브 기능
- **Push Notifications**: 학습 알림
- **Install Prompt**: 홈 화면 추가
- **App-like Experience**: 전체 화면 모드

## 📊 모니터링

### 성능 모니터링
- **Core Web Vitals**: LCP, FID, CLS 추적
- **Bundle Analyzer**: 번들 크기 분석
- **Lighthouse**: 성능 점수 측정

### 오류 추적
- **Error Boundary**: React 오류 처리
- **Console Logging**: 개발 환경 디버깅
- **User Feedback**: 사용자 피드백 수집

## 🤝 기여하기

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## � 지원

- **이슈 리포트**: GitHub Issues
- **문의사항**: dev@vibeedu.com
- **문서**: 프로젝트 Wiki

---

**바이브 에듀와 함께 정보처리기사 합격의 꿈을 이루세요!** 🎯✨

1. **환경변수**: 민감한 정보는 Vercel Environment Variables에 저장
2. **Firebase Rules**: Firestore 보안 규칙 설정 필수
3. **CORS**: 필요한 도메인만 허용
4. **인증**: 토큰 만료 시간 적절히 설정

## 🛠 개발 가이드

### 새로운 페이지 추가
1. `src/pages/` 에 컴포넌트 생성
2. `App.tsx` 에 라우트 추가
3. 네비게이션에 링크 추가

### 새로운 데이터베이스 서비스 추가
1. `src/lib/database.ts` 에 서비스 클래스 생성
2. `ServiceFactory` 에 서비스 등록
3. 컴포넌트에서 사용

### 결제 프로바이더 추가
1. `src/lib/payments.ts` 에 클래스 생성
2. `PaymentManager` 에 통합
3. UI 컴포넌트에서 사용

## 📝 라이센스

MIT License

## 🤝 기여

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

**Vibe Coding** - 현대적인 웹 개발을 위한 완전한 스택 🚀
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
