import { analytics } from './firebase';
import { logEvent, setUserId, setUserProperties } from 'firebase/analytics';

// Google Analytics 4 이벤트 추적
export class Analytics {
  static trackEvent(eventName: string, parameters?: Record<string, any>) {
    if (analytics) {
      logEvent(analytics, eventName, parameters);
    }
  }

  static setUser(userId: string, properties?: Record<string, any>) {
    if (analytics) {
      setUserId(analytics, userId);
      if (properties) {
        setUserProperties(analytics, properties);
      }
    }
  }

  // 페이지뷰 추적
  static trackPageView(pagePath: string, pageTitle?: string) {
    this.trackEvent('page_view', {
      page_path: pagePath,
      page_title: pageTitle,
    });
  }

  // 로그인 추적
  static trackLogin(method: string) {
    this.trackEvent('login', {
      method,
    });
  }

  // 결제 추적
  static trackPurchase(transactionId: string, value: number, currency = 'KRW') {
    this.trackEvent('purchase', {
      transaction_id: transactionId,
      value,
      currency,
    });
  }

  // 커스텀 이벤트
  static trackCustomEvent(eventName: string, data: Record<string, any>) {
    this.trackEvent(eventName, data);
  }
}

// 에러 리포팅
export class ErrorReporting {
  private static errorQueue: Array<{
    error: Error;
    context?: Record<string, any>;
    timestamp: number;
  }> = [];

  static reportError(error: Error, context?: Record<string, any>) {
    const errorData = {
      error,
      context,
      timestamp: Date.now(),
    };

    this.errorQueue.push(errorData);

    // Firebase Analytics로 에러 이벤트 전송
    Analytics.trackEvent('exception', {
      description: error.message,
      fatal: false,
      ...context,
    });

    // 실제 환경에서는 Sentry, LogRocket 등 사용
    console.error('Error reported:', errorData);
  }

  static reportCriticalError(error: Error, context?: Record<string, any>) {
    const errorData = {
      error,
      context,
      timestamp: Date.now(),
    };

    this.errorQueue.push(errorData);

    // Critical 에러는 즉시 서버로 전송
    Analytics.trackEvent('exception', {
      description: error.message,
      fatal: true,
      ...context,
    });

    console.error('Critical error reported:', errorData);
  }

  static getErrorQueue() {
    return this.errorQueue;
  }

  static clearErrorQueue() {
    this.errorQueue = [];
  }
}

// 성능 모니터링
export class PerformanceMonitoring {
  private static marks: Map<string, number> = new Map();

  static startMeasure(name: string) {
    this.marks.set(name, performance.now());
  }

  static endMeasure(name: string) {
    const startTime = this.marks.get(name);
    if (startTime) {
      const duration = performance.now() - startTime;
      this.marks.delete(name);

      Analytics.trackEvent('timing_complete', {
        name,
        value: Math.round(duration),
      });

      return duration;
    }
    return null;
  }

  static trackWebVitals() {
    // Core Web Vitals 추적 (간소화 버전)
    try {
      import('web-vitals').then((webVitals) => {
        // 사용 가능한 메트릭만 추적
        if (webVitals.onCLS) {
          webVitals.onCLS((metric: any) => {
            Analytics.trackEvent('web_vital', {
              name: 'CLS',
              value: metric.value,
            });
          });
        }

        if (webVitals.onFCP) {
          webVitals.onFCP((metric: any) => {
            Analytics.trackEvent('web_vital', {
              name: 'FCP',
              value: metric.value,
            });
          });
        }

        if (webVitals.onLCP) {
          webVitals.onLCP((metric: any) => {
            Analytics.trackEvent('web_vital', {
              name: 'LCP',
              value: metric.value,
            });
          });
        }

        if (webVitals.onTTFB) {
          webVitals.onTTFB((metric: any) => {
            Analytics.trackEvent('web_vital', {
              name: 'TTFB',
              value: metric.value,
            });
          });
        }
      });
    } catch (error) {
      console.warn('Web Vitals not available:', error);
    }
  }
}

// 전역 에러 핸들러 설정
export function setupGlobalErrorHandling() {
  // 일반 JavaScript 에러
  window.addEventListener('error', (event) => {
    ErrorReporting.reportError(event.error, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  // Promise rejection 에러
  window.addEventListener('unhandledrejection', (event) => {
    ErrorReporting.reportError(
      new Error(event.reason),
      { type: 'unhandledrejection' }
    );
  });

  // React Error Boundary용 글로벌 핸들러
  (window as any).__GLOBAL_ERROR_HANDLER__ = ErrorReporting.reportCriticalError;
}