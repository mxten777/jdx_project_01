# 🔌 API 레퍼런스

바이브 에듀 플랫폼의 주요 API와 훅, 컨텍스트 사용법을 설명합니다.

## 📚 Context APIs

### AuthContext

사용자 인증 상태를 관리하는 컨텍스트입니다.

```typescript
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
}
```

**사용 예시:**
```tsx
import { useAuth } from '../contexts/AuthContext';

function LoginComponent() {
  const { user, login, logout, loading } = useAuth();
  
  if (loading) return <div>로딩 중...</div>;
  
  return user ? (
    <button onClick={logout}>로그아웃</button>
  ) : (
    <button onClick={() => login('test@example.com', 'password')}>
      로그인
    </button>
  );
}
```

### ThemeContext

다크모드 및 테마 설정을 관리합니다.

```typescript
interface ThemeContextType {
  theme: 'light' | 'dark' | 'system';
  isDark: boolean;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleTheme: () => void;
}
```

**사용 예시:**
```tsx
import { useTheme } from '../contexts/ThemeContext';

function ThemeToggle() {
  const { theme, isDark, toggleTheme } = useTheme();
  
  return (
    <button onClick={toggleTheme}>
      {isDark ? '🌞' : '🌙'} {theme} 모드
    </button>
  );
}
```

### RealtimeContext

실시간 협업 기능을 제공합니다.

```typescript
interface RealtimeContextType {
  isConnected: boolean;
  currentRoom: string | null;
  connectedUsers: User[];
  messages: ChatMessage[];
  joinRoom: (roomId: string) => void;
  leaveRoom: () => void;
  sendMessage: (message: string) => void;
  sendCursorPosition: (x: number, y: number) => void;
}
```

**사용 예시:**
```tsx
import { useRealtime } from '../contexts/RealtimeContext';

function StudyRoom() {
  const { 
    isConnected, 
    connectedUsers, 
    messages, 
    joinRoom, 
    sendMessage 
  } = useRealtime();
  
  useEffect(() => {
    joinRoom('study-room-1');
  }, []);
  
  return (
    <div>
      <div>연결 상태: {isConnected ? '연결됨' : '연결 안됨'}</div>
      <div>참여자: {connectedUsers.length}명</div>
      <div>
        {messages.map(msg => (
          <div key={msg.id}>{msg.user}: {msg.text}</div>
        ))}
      </div>
    </div>
  );
}
```

### ABTestContext

A/B 테스팅 기능을 제공합니다.

```typescript
interface ABTestContextType {
  getVariant: (experimentId: string) => string;
  trackEvent: (experimentId: string, eventType: string, value?: number) => void;
  activeExperiments: ABTestExperiment[];
}
```

**사용 예시:**
```tsx
import { useABTest } from '../contexts/ABTestContext';

function LandingPage() {
  const { getVariant, trackEvent } = useABTest();
  
  const buttonVariant = getVariant('button-color-test');
  const buttonColor = buttonVariant === 'variant_a' ? 'blue' : 'green';
  
  const handleClick = () => {
    trackEvent('button-color-test', 'click');
  };
  
  return (
    <button 
      style={{ backgroundColor: buttonColor }}
      onClick={handleClick}
    >
      시작하기
    </button>
  );
}
```

## 🎯 Components API

### Button

재사용 가능한 버튼 컴포넌트입니다.

```typescript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}
```

**사용 예시:**
```tsx
import { Button } from '../components/ui/Button';

<Button variant="primary" size="lg" loading={isSubmitting}>
  제출하기
</Button>
```

### Chart Components

Chart.js 기반 차트 컴포넌트들입니다.

```typescript
interface ChartProps {
  data: ChartData;
  options?: ChartOptions;
  height?: number;
  width?: number;
}
```

**사용 예시:**
```tsx
import { LineChart, BarChart, DoughnutChart } from '../components/ui/Charts';

const data = {
  labels: ['1월', '2월', '3월'],
  datasets: [{
    label: '학습 시간',
    data: [12, 19, 23],
    borderColor: 'rgb(75, 192, 192)',
  }]
};

<LineChart data={data} height={300} />
```

### Modal

접근성을 고려한 모달 컴포넌트입니다.

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}
```

**사용 예시:**
```tsx
import { Modal } from '../components/ui/Modal';

function App() {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <>
      <button onClick={() => setIsOpen(true)}>모달 열기</button>
      <Modal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)}
        title="설정"
      >
        <p>모달 내용</p>
      </Modal>
    </>
  );
}
```

## 🔧 Utility Functions

### 날짜 유틸리티

```typescript
// src/utils/date.ts
export function formatDate(date: Date, format: string): string;
export function getRelativeTime(date: Date): string;
export function isToday(date: Date): boolean;
export function addDays(date: Date, days: number): Date;
```

**사용 예시:**
```tsx
import { formatDate, getRelativeTime } from '../utils/date';

const createdAt = new Date();
console.log(formatDate(createdAt, 'YYYY-MM-DD')); // 2024-03-15
console.log(getRelativeTime(createdAt)); // 방금 전
```

### 로컬 스토리지 유틸리티

```typescript
// src/utils/storage.ts
export function setItem<T>(key: string, value: T): void;
export function getItem<T>(key: string, defaultValue: T): T;
export function removeItem(key: string): void;
export function clear(): void;
```

**사용 예시:**
```tsx
import { setItem, getItem } from '../utils/storage';

// 사용자 설정 저장
setItem('userPreferences', { theme: 'dark', language: 'ko' });

// 사용자 설정 불러오기
const preferences = getItem('userPreferences', { theme: 'light', language: 'ko' });
```

### 성능 유틸리티

```typescript
// src/utils/performance.ts
export function debounce<T extends (...args: any[]) => any>(
  func: T, 
  delay: number
): T;

export function throttle<T extends (...args: any[]) => any>(
  func: T, 
  delay: number
): T;

export function measurePerformance(name: string, fn: () => void): void;
```

**사용 예시:**
```tsx
import { debounce, measurePerformance } from '../utils/performance';

// 검색 입력 디바운싱
const debouncedSearch = debounce((query: string) => {
  searchAPI(query);
}, 300);

// 성능 측정
measurePerformance('data-processing', () => {
  processLargeDataset();
});
```

## 📊 Analytics API

### 이벤트 추적

```typescript
// src/utils/analytics.ts
export function trackEvent(
  eventName: string, 
  properties?: Record<string, any>
): void;

export function trackPageView(pageName: string): void;
export function trackUserAction(action: string, value?: number): void;
export function setUserProperties(properties: Record<string, any>): void;
```

**사용 예시:**
```tsx
import { trackEvent, trackPageView } from '../utils/analytics';

// 페이지 조회 추적
useEffect(() => {
  trackPageView('dashboard');
}, []);

// 사용자 액션 추적
const handleQuizSubmit = () => {
  trackEvent('quiz_submitted', {
    quizId: 'quiz-001',
    score: 85,
    duration: 120
  });
};
```

## 🔒 Auth Utilities

### 권한 확인

```typescript
// src/utils/auth.ts
export function hasRole(user: User, role: string): boolean;
export function hasPermission(user: User, permission: string): boolean;
export function isAdmin(user: User): boolean;
export function canAccessRoute(user: User, route: string): boolean;
```

**사용 예시:**
```tsx
import { hasRole, isAdmin } from '../utils/auth';
import { useAuth } from '../contexts/AuthContext';

function AdminPanel() {
  const { user } = useAuth();
  
  if (!user || !isAdmin(user)) {
    return <div>접근 권한이 없습니다.</div>;
  }
  
  return <div>관리자 패널</div>;
}
```

## 🎨 Style Utilities

### CSS 클래스 유틸리티

```typescript
// src/utils/styles.ts
export function cn(...classes: (string | undefined | null)[]): string;
export function getThemeColor(color: string, shade?: number): string;
export function getResponsiveClass(
  base: string, 
  breakpoints: Record<string, string>
): string;
```

**사용 예시:**
```tsx
import { cn, getThemeColor } from '../utils/styles';

function Card({ className, variant = 'default' }) {
  return (
    <div 
      className={cn(
        'p-4 rounded-lg border',
        variant === 'primary' && 'bg-blue-50 border-blue-200',
        variant === 'secondary' && 'bg-gray-50 border-gray-200',
        className
      )}
      style={{ backgroundColor: getThemeColor('primary', 50) }}
    >
      카드 내용
    </div>
  );
}
```

## 🚀 API 호출

### HTTP 클라이언트

```typescript
// src/utils/api.ts
export class ApiClient {
  get<T>(url: string, config?: RequestConfig): Promise<T>;
  post<T>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  put<T>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  delete<T>(url: string, config?: RequestConfig): Promise<T>;
}

export const apiClient = new ApiClient();
```

**사용 예시:**
```tsx
import { apiClient } from '../utils/api';

// 사용자 데이터 가져오기
const fetchUser = async (userId: string) => {
  try {
    const user = await apiClient.get<User>(`/users/${userId}`);
    return user;
  } catch (error) {
    console.error('Failed to fetch user:', error);
    throw error;
  }
};

// 퀴즈 제출
const submitQuiz = async (quizData: QuizSubmission) => {
  try {
    const result = await apiClient.post<QuizResult>('/quiz/submit', quizData);
    return result;
  } catch (error) {
    console.error('Failed to submit quiz:', error);
    throw error;
  }
};
```

---

이 API 레퍼런스는 바이브 에듀 플랫폼의 주요 기능들을 효과적으로 사용할 수 있도록 도와줍니다. 더 자세한 정보가 필요하시면 각 컴포넌트의 TypeScript 타입 정의를 참조하세요.