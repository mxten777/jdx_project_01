# 🔧 개발 가이드

바이브 에듀 플랫폼 개발에 참여하는 개발자를 위한 종합 가이드입니다.

## 🚀 개발 환경 설정

### 1. 필수 도구 설치

```bash
# Node.js 18+ 설치 확인
node --version  # v18.0.0 이상

# npm 최신 버전 업데이트
npm install -g npm@latest

# Git 설치 확인
git --version

# VS Code 또는 선호하는 에디터 설치
```

### 2. 프로젝트 클론 및 설정

```bash
# 저장소 클론
git clone https://github.com/your-username/jdx_project_01.git
cd jdx_project_01

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env.local
# .env.local 파일을 편집하여 개발 환경 변수 입력

# 개발 서버 실행
npm run dev
```

### 3. VS Code 확장 프로그램 (권장)

- **ES7+ React/Redux/React-Native snippets**: React 스니펫
- **Tailwind CSS IntelliSense**: Tailwind 자동 완성
- **TypeScript Importer**: 자동 import
- **Prettier**: 코드 포맷팅
- **ESLint**: 코드 품질 검사
- **Auto Rename Tag**: HTML/JSX 태그 자동 리네임

## 📁 프로젝트 구조 이해

### 디렉토리 구조

```
src/
├── components/          # 재사용 가능한 컴포넌트
│   ├── ui/             # 기본 UI 컴포넌트 (Button, Input 등)
│   ├── layout/         # 레이아웃 컴포넌트 (Header, Sidebar 등)
│   └── features/       # 기능별 컴포넌트 (Quiz, Chart 등)
├── contexts/           # React Context 상태 관리
├── hooks/              # 커스텀 훅
├── pages/              # 페이지 컴포넌트
├── utils/              # 유틸리티 함수
├── types/              # TypeScript 타입 정의
└── styles/             # 글로벌 스타일
```

### 네이밍 컨벤션

- **컴포넌트**: PascalCase (`UserProfile.tsx`)
- **훅**: camelCase + use prefix (`useAuth.ts`)
- **유틸리티**: camelCase (`formatDate.ts`)
- **타입**: PascalCase + Type suffix (`UserType.ts`)
- **상수**: SCREAMING_SNAKE_CASE (`API_ENDPOINTS.ts`)

## 🎯 컴포넌트 개발 가이드

### 1. 컴포넌트 작성 규칙

```tsx
// ✅ 올바른 컴포넌트 구조
import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/styles';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  children,
  className
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors';
  
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
    outline: 'border border-gray-300 bg-transparent hover:bg-gray-50'
  };
  
  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg'
  };
  
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        (disabled || loading) && 'opacity-50 cursor-not-allowed',
        className
      )}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <LoadingSpinner className="mr-2" />}
      {children}
    </motion.button>
  );
}
```

### 2. 컴포넌트 구성 요소

1. **Import 구문**: React → 라이브러리 → 내부 모듈 순서
2. **인터페이스 정의**: Props 타입을 명확히 정의
3. **기본값 설정**: 디스트럭처링에서 기본값 지정
4. **스타일 관리**: cn 유틸리티로 클래스 조합
5. **접근성**: ARIA 속성과 키보드 네비게이션 고려

### 3. 상태 관리 패턴

```tsx
// ✅ 로컬 상태 관리
function QuizComponent() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 복잡한 상태는 useReducer 사용
  const [quizState, dispatch] = useReducer(quizReducer, initialState);
  
  return (
    // JSX
  );
}

// ✅ 전역 상태 관리 (Context)
const QuizContext = createContext<QuizContextType | null>(null);

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within QuizProvider');
  }
  return context;
}
```

## 🎨 스타일링 가이드

### 1. Tailwind CSS 사용법

```tsx
// ✅ 반응형 디자인
<div className="w-full md:w-1/2 lg:w-1/3">
  <h2 className="text-lg md:text-xl lg:text-2xl font-bold">
    제목
  </h2>
</div>

// ✅ 다크모드 대응
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  컨텐츠
</div>

// ✅ 호버 및 상태
<button className="bg-blue-500 hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50">
  버튼
</button>
```

### 2. 커스텀 CSS 변수

```css
/* src/styles/globals.css */
:root {
  /* 컬러 팔레트 */
  --color-primary-50: #eff6ff;
  --color-primary-500: #3b82f6;
  --color-primary-900: #1e3a8a;
  
  /* 타이포그래피 */
  --font-family-sans: 'Pretendard Variable', -apple-system, BlinkMacSystemFont, sans-serif;
  
  /* 간격 */
  --space-header: 4rem;
  --space-sidebar: 16rem;
}

[data-theme="dark"] {
  --color-background: #0f172a;
  --color-foreground: #f8fafc;
}
```

### 3. 애니메이션 가이드

```tsx
// ✅ Framer Motion 사용
import { motion, AnimatePresence } from 'framer-motion';

// 페이지 전환
<AnimatePresence mode="wait">
  <motion.div
    key={location.pathname}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
</AnimatePresence>

// 리스트 아이템 애니메이션
{items.map((item, index) => (
  <motion.div
    key={item.id}
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.1 }}
  >
    {item.content}
  </motion.div>
))}
```

## 🔧 유틸리티 함수 개발

### 1. 함수 작성 원칙

```typescript
// ✅ 순수 함수로 작성
export function formatDate(date: Date, format: string = 'YYYY-MM-DD'): string {
  // 사이드 이펙트 없음
  // 동일한 입력에 동일한 출력
  return format.replace(/YYYY/g, date.getFullYear().toString())
              .replace(/MM/g, (date.getMonth() + 1).toString().padStart(2, '0'))
              .replace(/DD/g, date.getDate().toString().padStart(2, '0'));
}

// ✅ 타입 안전성 보장
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// ✅ 에러 처리 포함
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}
```

### 2. 테스트 작성

```typescript
// src/utils/__tests__/formatDate.test.ts
import { describe, it, expect } from 'vitest';
import { formatDate } from '../formatDate';

describe('formatDate', () => {
  it('should format date correctly with default format', () => {
    const date = new Date('2024-03-15');
    expect(formatDate(date)).toBe('2024-03-15');
  });
  
  it('should format date with custom format', () => {
    const date = new Date('2024-03-15');
    expect(formatDate(date, 'DD/MM/YYYY')).toBe('15/03/2024');
  });
});
```

## 📊 상태 관리 패턴

### 1. Context 사용 가이드

```typescript
// ✅ 컨텍스트 정의
interface ThemeContextType {
  theme: 'light' | 'dark' | 'system';
  isDark: boolean;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

// ✅ Provider 구현
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [isDark, setIsDark] = useState(false);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = () => {
      if (theme === 'system') {
        setIsDark(mediaQuery.matches);
      } else {
        setIsDark(theme === 'dark');
      }
    };
    
    updateTheme();
    mediaQuery.addEventListener('change', updateTheme);
    
    return () => mediaQuery.removeEventListener('change', updateTheme);
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };
  
  return (
    <ThemeContext.Provider value={{ theme, isDark, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ✅ 훅 구현
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
```

### 2. 커스텀 훅 패턴

```typescript
// ✅ 데이터 페칭 훅
export function useQuizData(quizId: string) {
  const [data, setData] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    async function fetchQuiz() {
      try {
        setLoading(true);
        const quiz = await apiClient.get<Quiz>(`/quizzes/${quizId}`);
        setData(quiz);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }
    
    fetchQuiz();
  }, [quizId]);
  
  return { data, loading, error };
}

// ✅ 폼 관리 훅
export function useForm<T>(initialValues: T) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  
  const setValue = (key: keyof T, value: T[keyof T]) => {
    setValues(prev => ({ ...prev, [key]: value }));
    // 에러 클리어
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: undefined }));
    }
  };
  
  const validateField = (key: keyof T, validator: (value: T[keyof T]) => string | undefined) => {
    const error = validator(values[key]);
    setErrors(prev => ({ ...prev, [key]: error }));
    return !error;
  };
  
  return {
    values,
    errors,
    setValue,
    validateField,
    reset: () => setValues(initialValues)
  };
}
```

## 🧪 테스트 전략

### 1. 단위 테스트

```typescript
// src/components/__tests__/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../Button';

describe('Button Component', () => {
  it('renders with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
  
  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
  
  it('shows loading state correctly', () => {
    render(<Button loading>Submit</Button>);
    expect(screen.getByText('Submit')).toBeDisabled();
  });
});
```

### 2. 통합 테스트

```typescript
// src/pages/__tests__/QuizPage.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QuizPage } from '../QuizPage';
import { AuthProvider } from '../../contexts/AuthContext';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <MemoryRouter>
      <AuthProvider>
        {ui}
      </AuthProvider>
    </MemoryRouter>
  );
};

describe('QuizPage', () => {
  it('loads and displays quiz questions', async () => {
    renderWithProviders(<QuizPage />);
    
    await waitFor(() => {
      expect(screen.getByText('문제 1')).toBeInTheDocument();
    });
  });
});
```

## 🚀 성능 최적화 가이드

### 1. React 최적화

```tsx
// ✅ React.memo 사용
export const ExpensiveComponent = React.memo(function ExpensiveComponent({
  data,
  onUpdate
}: {
  data: ComplexData;
  onUpdate: (id: string) => void;
}) {
  return (
    // 복잡한 렌더링 로직
  );
});

// ✅ useMemo 사용
function DataProcessor({ items }: { items: Item[] }) {
  const processedData = useMemo(() => {
    return items
      .filter(item => item.active)
      .map(item => ({ ...item, computed: heavyComputation(item) }))
      .sort((a, b) => a.priority - b.priority);
  }, [items]);
  
  return <DataTable data={processedData} />;
}

// ✅ useCallback 사용
function ParentComponent() {
  const [count, setCount] = useState(0);
  
  const handleClick = useCallback((id: string) => {
    // 이벤트 처리 로직
    updateItem(id);
  }, []); // 의존성 배열 주의
  
  return (
    <div>
      {items.map(item => (
        <ChildComponent 
          key={item.id} 
          item={item} 
          onClick={handleClick} 
        />
      ))}
    </div>
  );
}
```

### 2. 번들 크기 최적화

```typescript
// ✅ 동적 import 사용
const LazyAdminPanel = lazy(() => import('./components/AdminPanel'));
const LazyChartComponent = lazy(() => import('./components/Chart'));

// ✅ Tree shaking 최적화
// 전체 라이브러리 import 피하기
import { debounce } from 'lodash'; // ❌
import debounce from 'lodash/debounce'; // ✅

// Chart.js selective import
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'; // ✅
```

## 🐛 디버깅 가이드

### 1. 개발 도구 활용

```typescript
// ✅ 조건부 로깅
const DEBUG = import.meta.env.DEV;

export function debugLog(message: string, data?: any) {
  if (DEBUG) {
    console.log(`[DEBUG] ${message}`, data);
  }
}

// ✅ React DevTools 프로파일러
function PerformanceMonitor({ children }: { children: React.ReactNode }) {
  return (
    <Profiler
      id="main-app"
      onRender={(id, phase, actualDuration) => {
        if (DEBUG && actualDuration > 16) {
          console.warn(`Slow render detected: ${id} (${actualDuration}ms)`);
        }
      }}
    >
      {children}
    </Profiler>
  );
}
```

### 2. 에러 경계 구현

```tsx
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // 에러 리포팅 서비스로 전송
    reportError(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback">
          <h2>문제가 발생했습니다</h2>
          <button onClick={() => window.location.reload()}>
            페이지 새로고침
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}
```

## 📝 코드 리뷰 가이드

### 체크리스트

- [ ] **기능성**: 요구사항을 정확히 구현했는가?
- [ ] **성능**: 불필요한 리렌더링이나 메모리 누수는 없는가?
- [ ] **보안**: 사용자 입력 검증과 XSS 방어가 적절한가?
- [ ] **접근성**: 키보드 네비게이션과 스크린 리더 지원이 되는가?
- [ ] **타입 안전성**: TypeScript 타입이 정확히 정의되었는가?
- [ ] **테스트**: 적절한 테스트 케이스가 작성되었는가?
- [ ] **문서화**: 복잡한 로직에 주석이 있는가?

### 좋은 PR 작성법

```markdown
## 변경 내용
- 실시간 채팅 기능 추가
- WebSocket 연결 관리 로직 구현
- 메시지 저장 및 표시 기능

## 테스트 방법
1. 개발 서버 실행 (`npm run dev`)
2. `/chat` 페이지 접속
3. 다른 브라우저에서 동일 페이지 접속
4. 메시지 송수신 테스트

## 스크린샷
[채팅 화면 스크린샷]

## 체크리스트
- [x] 기능 테스트 완료
- [x] 타입 에러 없음
- [x] ESLint 통과
- [ ] 성능 테스트 필요
```

---

이 개발 가이드를 따라 일관되고 고품질의 코드를 작성할 수 있습니다. 궁금한 점이 있으면 팀원들과 적극적으로 소통하세요!