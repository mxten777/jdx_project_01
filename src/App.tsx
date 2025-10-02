import { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { RealtimeProvider } from './contexts/RealtimeContext';
import { setupGlobalErrorHandling, PerformanceMonitoring } from './lib/analytics';
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';
import './App.css';

// 지연 로딩을 위한 페이지 컴포넌트들
const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const SubscriptionPage = lazy(() => import('./pages/SubscriptionPage'));
const FirestoreTestPage = lazy(() => import('./pages/FirestoreTestPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function App() {
  useEffect(() => {
    // 전역 에러 핸들링 설정
    setupGlobalErrorHandling();
    
    // 성능 모니터링 시작
    PerformanceMonitoring.trackWebVitals();
  }, []);

  return (
    <ThemeProvider defaultTheme="system">
      <AuthProvider>
        <RealtimeProvider>
          <Router>
            <Layout>
              <Suspense fallback={<LoadingSpinner size="lg" />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/quiz" element={<QuizPage />} />
                  <Route path="/subscription" element={<SubscriptionPage />} />
                  <Route path="/firestore-test" element={<FirestoreTestPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                </Routes>
              </Suspense>
            </Layout>
          </Router>
        </RealtimeProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
