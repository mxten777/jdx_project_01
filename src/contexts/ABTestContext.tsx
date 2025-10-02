import { useState, useEffect, createContext, useContext } from 'react';

// A/B 테스트 실험 타입 정의
export interface ABTestExperiment {
  id: string;
  name: string;
  variants: {
    [key: string]: {
      name: string;
      weight: number; // 0-100 사이의 가중치
      config: Record<string, any>;
    };
  };
  isActive: boolean;
  startDate: Date;
  endDate?: Date;
  targetAudience?: {
    segments?: string[];
    percentage?: number;
  };
}

// A/B 테스트 결과 타입
export interface ABTestResult {
  experimentId: string;
  variantId: string;
  userId: string;
  timestamp: Date;
  events: {
    [eventName: string]: number;
  };
}

// A/B 테스트 컨텍스트
interface ABTestContextType {
  experiments: Record<string, ABTestExperiment>;
  getVariant: (experimentId: string) => string | null;
  trackEvent: (experimentId: string, eventName: string, value?: number) => void;
  getExperimentConfig: (experimentId: string) => Record<string, any>;
  isInExperiment: (experimentId: string) => boolean;
}

const ABTestContext = createContext<ABTestContextType | undefined>(undefined);

export const useABTest = () => {
  const context = useContext(ABTestContext);
  if (!context) {
    throw new Error('useABTest must be used within ABTestProvider');
  }
  return context;
};

// 사용자 세그먼트 결정 함수
const getUserSegment = (): string[] => {
  const segments: string[] = [];
  
  // 디바이스 타입
  if (window.innerWidth < 768) {
    segments.push('mobile');
  } else {
    segments.push('desktop');
  }
  
  // 시간대
  const hour = new Date().getHours();
  if (hour >= 9 && hour < 18) {
    segments.push('business-hours');
  } else {
    segments.push('after-hours');
  }
  
  // 브라우저
  const userAgent = navigator.userAgent;
  if (userAgent.includes('Chrome')) segments.push('chrome');
  if (userAgent.includes('Safari')) segments.push('safari');
  if (userAgent.includes('Firefox')) segments.push('firefox');
  
  // 접속 지역 (시뮬레이션)
  segments.push('korea');
  
  return segments;
};

// 일관된 변형 할당을 위한 해시 함수
const hashUserId = (userId: string, experimentId: string): number => {
  const combined = `${userId}-${experimentId}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // 32bit 정수로 변환
  }
  return Math.abs(hash);
};

// 변형 선택 함수
const selectVariant = (experiment: ABTestExperiment, userId: string): string => {
  const hash = hashUserId(userId, experiment.id);
  const variants = Object.entries(experiment.variants);
  const totalWeight = variants.reduce((sum, [, variant]) => sum + variant.weight, 0);
  
  if (totalWeight === 0) return variants[0][0]; // 첫 번째 변형 반환
  
  const normalizedHash = (hash % 100) + 1; // 1-100
  const targetPercent = (normalizedHash / 100) * totalWeight;
  
  let currentWeight = 0;
  for (const [variantId, variant] of variants) {
    currentWeight += variant.weight;
    if (targetPercent <= currentWeight) {
      return variantId;
    }
  }
  
  return variants[0][0]; // fallback
};

// A/B 테스트 프로바이더
interface ABTestProviderProps {
  children: React.ReactNode;
  experiments: ABTestExperiment[];
  userId?: string;
}

export const ABTestProvider: React.FC<ABTestProviderProps> = ({
  children,
  experiments: experimentsList,
  userId = 'anonymous'
}) => {
  const [experiments, setExperiments] = useState<Record<string, ABTestExperiment>>({});
  const [userVariants, setUserVariants] = useState<Record<string, string>>({});
  const [userSegments] = useState<string[]>(getUserSegment());

  // 실험 초기화
  useEffect(() => {
    const experimentsMap = experimentsList.reduce((acc, exp) => {
      acc[exp.id] = exp;
      return acc;
    }, {} as Record<string, ABTestExperiment>);
    
    setExperiments(experimentsMap);
    
    // 로컬 스토리지에서 기존 변형 할당 복원
    const storedVariants = localStorage.getItem('ab-test-variants');
    if (storedVariants) {
      try {
        setUserVariants(JSON.parse(storedVariants));
      } catch (error) {
        console.warn('Failed to parse stored AB test variants:', error);
      }
    }
  }, [experimentsList]);

  // 변형 할당 저장
  useEffect(() => {
    localStorage.setItem('ab-test-variants', JSON.stringify(userVariants));
  }, [userVariants]);

  // 실험 자격 확인
  const isEligibleForExperiment = (experiment: ABTestExperiment): boolean => {
    if (!experiment.isActive) return false;
    
    const now = new Date();
    if (now < experiment.startDate) return false;
    if (experiment.endDate && now > experiment.endDate) return false;
    
    // 대상 오디언스 확인
    if (experiment.targetAudience) {
      const { segments, percentage } = experiment.targetAudience;
      
      // 세그먼트 확인
      if (segments && segments.length > 0) {
        const hasMatchingSegment = segments.some(segment => 
          userSegments.includes(segment)
        );
        if (!hasMatchingSegment) return false;
      }
      
      // 퍼센티지 확인
      if (percentage && percentage < 100) {
        const hash = hashUserId(userId, experiment.id);
        const userPercent = (hash % 100) + 1;
        if (userPercent > percentage) return false;
      }
    }
    
    return true;
  };

  // 변형 가져오기
  const getVariant = (experimentId: string): string | null => {
    const experiment = experiments[experimentId];
    if (!experiment || !isEligibleForExperiment(experiment)) {
      return null;
    }
    
    // 이미 할당된 변형이 있으면 반환
    if (userVariants[experimentId]) {
      return userVariants[experimentId];
    }
    
    // 새로운 변형 할당
    const variant = selectVariant(experiment, userId);
    setUserVariants(prev => ({
      ...prev,
      [experimentId]: variant
    }));
    
    // 실험 참여 추적
    trackEvent(experimentId, 'experiment_entered');
    
    return variant;
  };

  // 이벤트 추적
  const trackEvent = (experimentId: string, eventName: string, value: number = 1) => {
    const variant = userVariants[experimentId];
    if (!variant) return;
    
    const result: ABTestResult = {
      experimentId,
      variantId: variant,
      userId,
      timestamp: new Date(),
      events: { [eventName]: value }
    };
    
    // 로컬 스토리지에 결과 저장 (실제로는 서버로 전송)
    const storedResults = localStorage.getItem('ab-test-results') || '[]';
    try {
      const results = JSON.parse(storedResults);
      results.push(result);
      localStorage.setItem('ab-test-results', JSON.stringify(results));
    } catch (error) {
      console.warn('Failed to store AB test result:', error);
    }
    
    // 분석 시스템으로 전송 (Analytics 연동)
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'ab_test_event', {
        experiment_id: experimentId,
        variant_id: variant,
        event_name: eventName,
        event_value: value
      });
    }
  };

  // 실험 설정 가져오기
  const getExperimentConfig = (experimentId: string): Record<string, any> => {
    const variant = getVariant(experimentId);
    if (!variant) return {};
    
    return experiments[experimentId]?.variants[variant]?.config || {};
  };

  // 실험 참여 여부 확인
  const isInExperiment = (experimentId: string): boolean => {
    return getVariant(experimentId) !== null;
  };

  const value = {
    experiments,
    getVariant,
    trackEvent,
    getExperimentConfig,
    isInExperiment
  };

  return (
    <ABTestContext.Provider value={value}>
      {children}
    </ABTestContext.Provider>
  );
};

// A/B 테스트 훅들
export const useExperiment = (experimentId: string) => {
  const { getVariant, trackEvent, getExperimentConfig, isInExperiment } = useABTest();
  
  const variant = getVariant(experimentId);
  const config = getExperimentConfig(experimentId);
  const isActive = isInExperiment(experimentId);
  
  return {
    variant,
    config,
    isActive,
    track: (eventName: string, value?: number) => trackEvent(experimentId, eventName, value)
  };
};

// A/B 테스트 결과 분석 유틸리티
export class ABTestAnalyzer {
  static getResults(): ABTestResult[] {
    const storedResults = localStorage.getItem('ab-test-results') || '[]';
    try {
      return JSON.parse(storedResults);
    } catch {
      return [];
    }
  }
  
  static getExperimentStats(experimentId: string) {
    const results = this.getResults().filter(r => r.experimentId === experimentId);
    const variants = [...new Set(results.map(r => r.variantId))];
    
    const stats = variants.map(variant => {
      const variantResults = results.filter(r => r.variantId === variant);
      const events = variantResults.reduce((acc, result) => {
        Object.entries(result.events).forEach(([event, value]) => {
          acc[event] = (acc[event] || 0) + value;
        });
        return acc;
      }, {} as Record<string, number>);
      
      return {
        variant,
        participants: variantResults.length,
        events
      };
    });
    
    return {
      experimentId,
      totalParticipants: results.length,
      variants: stats
    };
  }
  
  static clearResults() {
    localStorage.removeItem('ab-test-results');
  }
}