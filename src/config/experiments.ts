import type { ABTestExperiment } from '../contexts/ABTestContext';

// 현재 활성화된 A/B 테스트 실험들
export const activeExperiments: ABTestExperiment[] = [
  {
    id: 'hero-button-color',
    name: '메인 페이지 버튼 색상 테스트',
    variants: {
      control: {
        name: '기본 파란색',
        weight: 50,
        config: {
          buttonColor: 'bg-blue-600 hover:bg-blue-700',
          buttonText: '지금 시작하기',
          trackingLabel: 'blue-button'
        }
      },
      variant_a: {
        name: '초록색',
        weight: 25,
        config: {
          buttonColor: 'bg-green-600 hover:bg-green-700',
          buttonText: '지금 시작하기',
          trackingLabel: 'green-button'
        }
      },
      variant_b: {
        name: '보라색 + 다른 텍스트',
        weight: 25,
        config: {
          buttonColor: 'bg-purple-600 hover:bg-purple-700',
          buttonText: '무료로 체험하기',
          trackingLabel: 'purple-button'
        }
      }
    },
    isActive: true,
    startDate: new Date('2025-10-01'),
    endDate: new Date('2025-12-31'),
    targetAudience: {
      percentage: 80 // 80%의 사용자만 참여
    }
  },
  
  {
    id: 'dashboard-layout',
    name: '대시보드 레이아웃 테스트',
    variants: {
      control: {
        name: '기본 레이아웃',
        weight: 50,
        config: {
          layout: 'grid',
          cardStyle: 'shadow-md',
          showProgressRing: true,
          chartType: 'line'
        }
      },
      variant_a: {
        name: '카드형 레이아웃',
        weight: 50,
        config: {
          layout: 'cards',
          cardStyle: 'shadow-lg border',
          showProgressRing: false,
          chartType: 'doughnut'
        }
      }
    },
    isActive: true,
    startDate: new Date('2025-10-01'),
    targetAudience: {
      segments: ['desktop'], // 데스크톱 사용자만
      percentage: 100
    }
  },
  
  {
    id: 'quiz-timer-visibility',
    name: '퀴즈 타이머 표시 테스트',
    variants: {
      control: {
        name: '타이머 항상 표시',
        weight: 50,
        config: {
          showTimer: true,
          timerPosition: 'top',
          timerStyle: 'default'
        }
      },
      variant_a: {
        name: '타이머 숨김',
        weight: 25,
        config: {
          showTimer: false,
          timerPosition: 'none',
          timerStyle: 'none'
        }
      },
      variant_b: {
        name: '작은 타이머',
        weight: 25,
        config: {
          showTimer: true,
          timerPosition: 'corner',
          timerStyle: 'minimal'
        }
      }
    },
    isActive: true,
    startDate: new Date('2025-10-01'),
    targetAudience: {
      segments: ['mobile'], // 모바일 사용자만
      percentage: 60
    }
  },
  
  {
    id: 'subscription-pricing',
    name: '구독 가격 표시 테스트',
    variants: {
      control: {
        name: '기본 가격',
        weight: 50,
        config: {
          monthlyPrice: 29000,
          yearlyPrice: 290000,
          showDiscount: false,
          highlightYearly: false
        }
      },
      variant_a: {
        name: '할인 강조',
        weight: 50,
        config: {
          monthlyPrice: 29000,
          yearlyPrice: 232000, // 20% 할인
          showDiscount: true,
          highlightYearly: true,
          discountText: '20% 할인!'
        }
      }
    },
    isActive: true,
    startDate: new Date('2025-10-01'),
    targetAudience: {
      percentage: 100
    }
  },
  
  {
    id: 'onboarding-flow',
    name: '온보딩 플로우 테스트',
    variants: {
      control: {
        name: '기존 온보딩',
        weight: 50,
        config: {
          steps: 3,
          showProgress: true,
          allowSkip: true,
          style: 'modal'
        }
      },
      variant_a: {
        name: '간소화된 온보딩',
        weight: 50,
        config: {
          steps: 2,
          showProgress: false,
          allowSkip: false,
          style: 'inline'
        }
      }
    },
    isActive: true,
    startDate: new Date('2025-10-01'),
    targetAudience: {
      segments: ['business-hours'],
      percentage: 75
    }
  }
];

// 실험별 성공 지표 정의
export const experimentGoals = {
  'hero-button-color': {
    primaryMetric: 'button_click',
    secondaryMetrics: ['page_view', 'signup_start'],
    description: '메인 버튼 클릭률 향상'
  },
  'dashboard-layout': {
    primaryMetric: 'dashboard_engagement',
    secondaryMetrics: ['time_on_page', 'chart_interaction'],
    description: '대시보드 사용자 참여도 향상'
  },
  'quiz-timer-visibility': {
    primaryMetric: 'quiz_completion',
    secondaryMetrics: ['quiz_accuracy', 'quiz_time'],
    description: '퀴즈 완료율 및 정확도 향상'
  },
  'subscription-pricing': {
    primaryMetric: 'subscription_conversion',
    secondaryMetrics: ['pricing_page_time', 'yearly_selection'],
    description: '구독 전환율 향상'
  },
  'onboarding-flow': {
    primaryMetric: 'onboarding_completion',
    secondaryMetrics: ['first_quiz_start', 'user_retention_day1'],
    description: '온보딩 완료율 및 초기 참여도 향상'
  }
};

// A/B 테스트 결과 대시보드를 위한 Mock 데이터
export const mockExperimentResults = {
  'hero-button-color': {
    control: {
      participants: 1250,
      conversions: 187,
      conversionRate: 14.96,
      confidence: 95
    },
    variant_a: {
      participants: 625,
      conversions: 108,
      conversionRate: 17.28,
      confidence: 92
    },
    variant_b: {
      participants: 625,
      conversions: 143,
      conversionRate: 22.88,
      confidence: 99
    }
  },
  'dashboard-layout': {
    control: {
      participants: 890,
      conversions: 623,
      conversionRate: 70.0,
      confidence: 87
    },
    variant_a: {
      participants: 890,
      conversions: 712,
      conversionRate: 80.0,
      confidence: 96
    }
  }
};