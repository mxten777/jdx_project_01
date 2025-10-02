// 구독 관련 타입 정의
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  period: 'monthly' | 'yearly';
  features: string[];
  isPopular?: boolean;
  stripePriceId?: string;
  description: string;
}

export interface UserSubscription {
  id: string;
  userId: string;
  planId: string;
  status: 'active' | 'cancelled' | 'expired' | 'trial';
  startDate: Date;
  endDate: Date;
  expiresAt: Date;
  autoRenew: boolean;
  paymentMethod: string;
  usage?: {
    questionsAnswered: number;
    mockExamsTaken: number;
    aiRecommendations: number;
    resetDate: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentHistory {
  id: string;
  userId: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  status: 'success' | 'failed' | 'pending';
  paymentDate: Date;
  paymentMethod: string;
  transactionId: string;
}

// 구독 플랜 정의
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: '무료 체험',
    price: 0,
    period: 'monthly',
    description: '기본 학습 기능을 체험해보세요',
    features: [
      '일일 3문제 제한',
      '기본 과목 학습',
      '간단한 통계',
      '광고 포함'
    ]
  },
  {
    id: 'basic',
    name: '베이직',
    price: 4900,
    period: 'monthly',
    description: '개인 학습자를 위한 필수 기능',
    features: [
      '무제한 문제 풀이',
      '전체 과목 접근',
      '오답노트 기능',
      '상세한 학습 분석',
      '광고 제거',
      '모의고사 기능'
    ]
  },
  {
    id: 'premium',
    name: '프리미엄',
    price: 9900,
    period: 'monthly',
    isPopular: true,
    description: '최고의 학습 경험을 원하는 분들께',
    features: [
      '베이직 플랜 모든 기능',
      'AI 맞춤 학습 추천',
      '약점 분석 리포트',
      '스터디 플래너',
      '1:1 학습 상담 (월 1회)',
      '우선 고객지원',
      '새로운 기능 우선 체험'
    ]
  },
  {
    id: 'basic_yearly',
    name: '베이직 (연간)',
    price: 49000,
    period: 'yearly',
    description: '베이직 플랜 12개월 (17% 할인)',
    features: [
      '베이직 플랜 모든 기능',
      '연간 결제 17% 할인',
      '무료 1개월 추가'
    ]
  },
  {
    id: 'premium_yearly',
    name: '프리미엄 (연간)',
    price: 99000,
    period: 'yearly',
    description: '프리미엄 플랜 12개월 (17% 할인)',
    features: [
      '프리미엄 플랜 모든 기능',
      '연간 결제 17% 할인',
      '무료 1개월 추가',
      '학습 교재 PDF 제공'
    ]
  }
];

// 기능별 접근 권한
export const FEATURE_ACCESS = {
  daily_quiz_limit: {
    free: 3,
    basic: Infinity,
    premium: Infinity
  },
  mock_exam: {
    free: false,
    basic: true,
    premium: true
  },
  wrong_answer_note: {
    free: false,
    basic: true,
    premium: true
  },
  detailed_analytics: {
    free: false,
    basic: true,
    premium: true
  },
  ai_recommendations: {
    free: false,
    basic: false,
    premium: true
  },
  priority_support: {
    free: false,
    basic: false,
    premium: true
  }
} as const;