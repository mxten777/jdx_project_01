import { useState } from 'react';
import { Check, X, Crown, Zap, Star } from 'lucide-react';
import { SUBSCRIPTION_PLANS, type SubscriptionPlan } from '../types/subscription';

interface SubscriptionPlansProps {
  currentPlan?: string;
  onSelectPlan: (plan: SubscriptionPlan) => void;
  loading?: boolean;
}

export default function SubscriptionPlans({ currentPlan = 'free', onSelectPlan, loading = false }: SubscriptionPlansProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'yearly'>('monthly');

  const filteredPlans = SUBSCRIPTION_PLANS.filter(plan => 
    plan.id === 'free' || plan.period === selectedPeriod
  );

  const formatPrice = (price: number, period: 'monthly' | 'yearly') => {
    if (price === 0) return '무료';
    
    return `₩${price.toLocaleString()}${period === 'monthly' ? '/월' : '/년'}`;
  };

  const getMonthlyEquivalent = (price: number, period: 'monthly' | 'yearly') => {
    if (period === 'monthly' || price === 0) return null;
    const monthly = Math.round(price / 12);
    return `월 ₩${monthly.toLocaleString()} 상당`;
  };

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'free': return <Zap className="w-6 h-6" />;
      case 'basic': 
      case 'basic_yearly': return <Star className="w-6 h-6" />;
      case 'premium':
      case 'premium_yearly': return <Crown className="w-6 h-6" />;
      default: return <Star className="w-6 h-6" />;
    }
  };

  const getPlanColor = (planId: string) => {
    switch (planId) {
      case 'free': return 'text-gray-600';
      case 'basic':
      case 'basic_yearly': return 'text-blue-600';
      case 'premium':
      case 'premium_yearly': return 'text-purple-600';
      default: return 'text-blue-600';
    }
  };

  const getBorderColor = (planId: string, isPopular: boolean) => {
    if (isPopular) return 'border-purple-500 ring-2 ring-purple-200';
    switch (planId) {
      case 'free': return 'border-gray-200';
      case 'basic':
      case 'basic_yearly': return 'border-blue-200';
      case 'premium':
      case 'premium_yearly': return 'border-purple-200';
      default: return 'border-gray-200';
    }
  };

  const getButtonColor = (planId: string, isPopular: boolean) => {
    if (isPopular) return 'bg-purple-600 hover:bg-purple-700 text-white';
    switch (planId) {
      case 'free': return 'bg-gray-600 hover:bg-gray-700 text-white';
      case 'basic':
      case 'basic_yearly': return 'bg-blue-600 hover:bg-blue-700 text-white';
      case 'premium':
      case 'premium_yearly': return 'bg-purple-600 hover:bg-purple-700 text-white';
      default: return 'bg-blue-600 hover:bg-blue-700 text-white';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* 헤더 */}
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          구독 플랜 선택
        </h2>
        <p className="text-lg text-gray-600 mb-8">
          당신의 학습 목표에 맞는 최적의 플랜을 선택하세요
        </p>

        {/* 기간 선택 토글 */}
        <div className="inline-flex items-center bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedPeriod('monthly')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedPeriod === 'monthly'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            월간 결제
          </button>
          <button
            onClick={() => setSelectedPeriod('yearly')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors relative ${
              selectedPeriod === 'yearly'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            연간 결제
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full">
              17%
            </span>
          </button>
        </div>
      </div>

      {/* 플랜 카드들 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {filteredPlans.map((plan) => (
          <div
            key={plan.id}
            className={`relative bg-white rounded-2xl shadow-lg p-6 ${getBorderColor(plan.id, plan.isPopular || false)} border-2 transition-all hover:shadow-xl`}
          >
            {/* 인기 배지 */}
            {plan.isPopular && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                  🔥 가장 인기
                </span>
              </div>
            )}

            {/* 현재 플랜 배지 */}
            {currentPlan === plan.id && (
              <div className="absolute -top-3 right-4">
                <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                  ✓ 현재 플랜
                </span>
              </div>
            )}

            <div className="text-center mb-6">
              {/* 아이콘 */}
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4 ${getPlanColor(plan.id)} bg-opacity-10`}>
                <div className={getPlanColor(plan.id)}>
                  {getPlanIcon(plan.id)}
                </div>
              </div>

              {/* 플랜 이름 */}
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {plan.name}
              </h3>

              {/* 가격 */}
              <div className="mb-2">
                <span className="text-3xl font-bold text-gray-900">
                  {formatPrice(plan.price, plan.period)}
                </span>
                {getMonthlyEquivalent(plan.price, plan.period) && (
                  <p className="text-sm text-gray-500 mt-1">
                    {getMonthlyEquivalent(plan.price, plan.period)}
                  </p>
                )}
              </div>

              {/* 설명 */}
              <p className="text-sm text-gray-600">
                {plan.description}
              </p>
            </div>

            {/* 기능 목록 */}
            <div className="space-y-3 mb-6">
              {plan.features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">{feature}</span>
                </div>
              ))}
            </div>

            {/* 선택 버튼 */}
            <button
              onClick={() => onSelectPlan(plan)}
              disabled={loading || currentPlan === plan.id}
              className={`w-full py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                currentPlan === plan.id
                  ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                  : getButtonColor(plan.id, plan.isPopular || false)
              }`}
            >
              {loading ? '처리중...' : 
               currentPlan === plan.id ? '현재 플랜' :
               plan.price === 0 ? '무료 시작' : '선택하기'}
            </button>
          </div>
        ))}
      </div>

      {/* 비교표 (선택사항) */}
      <div className="mt-16 bg-gray-50 rounded-2xl p-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          플랜별 기능 비교
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-900">기능</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">무료</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">베이직</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">프리미엄</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="py-3 px-4 text-gray-700">일일 문제 수</td>
                <td className="text-center py-3 px-4">3문제</td>
                <td className="text-center py-3 px-4">무제한</td>
                <td className="text-center py-3 px-4">무제한</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-700">모의고사</td>
                <td className="text-center py-3 px-4"><X className="w-5 h-5 text-red-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-700">오답노트</td>
                <td className="text-center py-3 px-4"><X className="w-5 h-5 text-red-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-700">AI 맞춤 추천</td>
                <td className="text-center py-3 px-4"><X className="w-5 h-5 text-red-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><X className="w-5 h-5 text-red-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-700">1:1 학습 상담</td>
                <td className="text-center py-3 px-4"><X className="w-5 h-5 text-red-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><X className="w-5 h-5 text-red-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ 섹션 */}
      <div className="mt-16 text-center">
        <h3 className="text-2xl font-bold text-gray-900 mb-8">자주 묻는 질문</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left max-w-4xl mx-auto">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h4 className="font-semibold text-gray-900 mb-2">언제든지 구독을 취소할 수 있나요?</h4>
            <p className="text-gray-600 text-sm">네, 언제든지 구독을 취소할 수 있습니다. 취소 후에도 결제 기간 끝까지는 모든 기능을 이용하실 수 있습니다.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h4 className="font-semibold text-gray-900 mb-2">플랜 변경이 가능한가요?</h4>
            <p className="text-gray-600 text-sm">네, 언제든지 플랜을 업그레이드하거나 다운그레이드할 수 있습니다. 차액은 비례 계산하여 정산됩니다.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h4 className="font-semibold text-gray-900 mb-2">환불 정책은 어떻게 되나요?</h4>
            <p className="text-gray-600 text-sm">7일 무조건 환불 보장을 제공합니다. 서비스에 만족하지 않으시면 전액 환불해드립니다.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h4 className="font-semibold text-gray-900 mb-2">학생 할인이 있나요?</h4>
            <p className="text-gray-600 text-sm">학생증 인증 시 모든 유료 플랜에서 30% 할인을 제공합니다. 고객지원으로 문의해주세요.</p>
          </div>
        </div>
      </div>
    </div>
  );
}