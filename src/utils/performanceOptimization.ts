// 성능 최적화를 위한 추가 유틸리티들

// 번들 분석기
export class BundleAnalyzer {
  static analyzeChunks() {
    const chunks = document.querySelectorAll('script[src]');
    const chunkSizes: { name: string; size: number }[] = [];
    
    chunks.forEach((script) => {
      const src = (script as HTMLScriptElement).src;
      if (src.includes('assets/')) {
        // 추정 크기 계산 (실제로는 네트워크 탭에서 가져와야 함)
        fetch(src, { method: 'HEAD' })
          .then(response => {
            const size = parseInt(response.headers.get('content-length') || '0');
            chunkSizes.push({
              name: src.split('/').pop() || 'unknown',
              size
            });
          })
          .catch(() => {
            // 에러 무시
          });
      }
    });
    
    return chunkSizes;
  }

  static getUnusedCode() {
    // CSS 사용량 분석
    const unusedCSS: string[] = [];
    const stylesheets = document.styleSheets;
    
    Array.from(stylesheets).forEach(sheet => {
      try {
        const rules = sheet.cssRules || sheet.rules;
        Array.from(rules).forEach(rule => {
          if (rule.type === CSSRule.STYLE_RULE) {
            const styleRule = rule as CSSStyleRule;
            try {
              if (!document.querySelector(styleRule.selectorText)) {
                unusedCSS.push(styleRule.selectorText);
              }
            } catch (e) {
              // 일부 복잡한 셀렉터는 querySelector로 확인 불가
            }
          }
        });
      } catch (e) {
        // Cross-origin 스타일시트는 접근 불가
      }
    });
    
    return { unusedCSS };
  }
}

// 리소스 힌트 관리
export class ResourceHints {
  private static preloadedResources = new Set<string>();
  private static prefetchedResources = new Set<string>();

  static preloadCriticalResources() {
    const criticalResources = [
      '/fonts/pretendard-variable.woff2',
      '/images/baikal_logo.png'
    ];

    criticalResources.forEach(resource => {
      if (!this.preloadedResources.has(resource)) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = resource;
        
        if (resource.endsWith('.woff2')) {
          link.as = 'font';
          link.type = 'font/woff2';
          link.crossOrigin = '';
        } else if (resource.match(/\.(png|jpg|jpeg|webp)$/)) {
          link.as = 'image';
        }
        
        document.head.appendChild(link);
        this.preloadedResources.add(resource);
      }
    });
  }

  static prefetchNextPageResources(pathname: string) {
    const routeResources: Record<string, string[]> = {
      '/': ['/dashboard', '/quiz'],
      '/dashboard': ['/quiz', '/subscription'],
      '/quiz': ['/dashboard']
    };

    const resources = routeResources[pathname] || [];
    
    resources.forEach(resource => {
      if (!this.prefetchedResources.has(resource)) {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = resource;
        document.head.appendChild(link);
        this.prefetchedResources.add(resource);
      }
    });
  }

  static preconnectToExternalDomains() {
    const externalDomains = [
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com',
      'https://firebaseapp.com'
    ];

    externalDomains.forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = domain;
      link.crossOrigin = '';
      document.head.appendChild(link);
    });
  }
}

// 메모리 관리
export class MemoryManager {
  private static observers = new Set<MutationObserver | IntersectionObserver | ResizeObserver>();
  private static intervals = new Set<number>();
  private static timeouts = new Set<number>();

  static trackObserver(observer: MutationObserver | IntersectionObserver | ResizeObserver) {
    this.observers.add(observer);
  }

  static trackInterval(id: number) {
    this.intervals.add(id);
  }

  static trackTimeout(id: number) {
    this.timeouts.add(id);
  }

  static cleanup() {
    // 옵저버 정리
    this.observers.forEach(observer => {
      observer.disconnect();
    });
    this.observers.clear();

    // 인터벌 정리
    this.intervals.forEach(id => {
      clearInterval(id);
    });
    this.intervals.clear();

    // 타임아웃 정리
    this.timeouts.forEach(id => {
      clearTimeout(id);
    });
    this.timeouts.clear();

    // 전역 이벤트 리스너 정리
    this.cleanupGlobalEventListeners();
  }

  private static cleanupGlobalEventListeners() {
    // 메모리 누수 방지를 위한 이벤트 리스너 정리
    const events = ['resize', 'scroll', 'orientationchange'];
    events.forEach(event => {
      const listeners = (window as any).__eventListeners?.[event] || [];
      listeners.forEach((listener: EventListener) => {
        window.removeEventListener(event, listener);
      });
    });
  }

  static getMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: Math.round(memory.usedJSHeapSize / 1024 / 1024), // MB
        total: Math.round(memory.totalJSHeapSize / 1024 / 1024), // MB
        limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024), // MB
        usagePercent: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
      };
    }
    return null;
  }
}

// 네트워크 최적화
export class NetworkOptimizer {
  private static connectionInfo = this.getConnectionInfo();

  static getConnectionInfo() {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      return {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      };
    }
    return null;
  }

  static shouldLoadHeavyResources(): boolean {
    if (!this.connectionInfo) return true;
    
    // 느린 연결이거나 데이터 절약 모드일 때는 무거운 리소스 로드 제한
    return !(
      this.connectionInfo.saveData ||
      this.connectionInfo.effectiveType === 'slow-2g' ||
      this.connectionInfo.effectiveType === '2g'
    );
  }

  static getOptimalImageQuality(): number {
    if (!this.connectionInfo) return 0.8;
    
    switch (this.connectionInfo.effectiveType) {
      case 'slow-2g':
      case '2g':
        return 0.5;
      case '3g':
        return 0.7;
      case '4g':
      default:
        return 0.8;
    }
  }

  static shouldUseServiceWorker(): boolean {
    // 데이터 절약 모드가 아닐 때만 Service Worker 적극 활용
    return !this.connectionInfo?.saveData;
  }
}

// 성능 최적화 전략
export class PerformanceOptimizer {
  static applyOptimizations() {
    // 중요 리소스 프리로드
    ResourceHints.preloadCriticalResources();
    ResourceHints.preconnectToExternalDomains();
    
    // 현재 라우트에 따른 다음 페이지 프리페치
    ResourceHints.prefetchNextPageResources(window.location.pathname);
    
    // 이미지 품질 최적화
    this.optimizeImageLoading();
    
    // 폰트 로딩 최적화
    this.optimizeFontLoading();
    
    // 스크롤 성능 최적화
    this.optimizeScrollPerformance();
  }

  private static optimizeImageLoading() {
    // 뷰포트 밖 이미지들에 loading="lazy" 속성 추가
    const images = document.querySelectorAll('img:not([loading])');
    images.forEach((img, index) => {
      if (index > 2) { // 첫 3개 이미지는 즉시 로드
        (img as HTMLImageElement).loading = 'lazy';
      }
    });
  }

  private static optimizeFontLoading() {
    // 폰트 디스플레이 최적화
    const style = document.createElement('style');
    style.textContent = `
      @font-face {
        font-family: 'Pretendard Variable';
        src: url('/fonts/pretendard-variable.woff2') format('woff2');
        font-display: swap;
      }
    `;
    document.head.appendChild(style);
  }

  private static optimizeScrollPerformance() {
    // 패시브 이벤트 리스너 사용
    let ticking = false;
    
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          // 스크롤 핸들링 로직
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
  }
}