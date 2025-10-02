import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Check, Settings, Calendar, CreditCard, AlertTriangle } from 'lucide-react';
import { type UserSubscription, SUBSCRIPTION_PLANS } from '../types/subscription';

interface SubscriptionStatusProps {
  subscription: UserSubscription | null;
  onManageSubscription: () => void;
  onUpgrade: () => void;
}

export default function SubscriptionStatus({ subscription, onManageSubscription, onUpgrade }: SubscriptionStatusProps) {
  const { user } = useAuth();
  const [daysUntilExpiry, setDaysUntilExpiry] = useState<number | null>(null);

  useEffect(() => {
    if (subscription?.expiresAt) {
      const now = new Date();
      const expiryDate = new Date(subscription.expiresAt);
      const diffTime = expiryDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setDaysUntilExpiry(diffDays);
    }
  }, [subscription]);

  if (!user) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">로그인이 필요합니다</h3>
          <p className="text-gray-600">구독 정보를 확인하려면 로그인해주세요.</p>
        </div>
      </div>
    );
  }

  const currentPlan = SUBSCRIPTION_PLANS.find(plan => plan.id === subscription?.planId) || SUBSCRIPTION_PLANS[0];
  const isActive = subscription?.status === 'active';

  const getStatusColor = () => {
    switch (subscription?.status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-yellow-600 bg-yellow-100';
      case 'expired': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = () => {
    switch (subscription?.status) {
      case 'active': return '활성';
      case 'cancelled': return '취소됨';
      case 'expired': return '만료됨';
      default: return '비활성';
    }
  };

  const getExpiryWarning = () => {
    if (!daysUntilExpiry) return null;

    if (daysUntilExpiry <= 0) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
            <span className="text-red-800 font-medium">구독이 만료되었습니다</span>
          </div>
          <p className="text-red-700 text-sm mt-1">
            계속 이용하시려면 구독을 갱신해주세요.
          </p>
        </div>
      );
    }

    if (daysUntilExpiry <= 7) {
      return (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-yellow-500 mr-2" />
            <span className="text-yellow-800 font-medium">
              구독이 {daysUntilExpiry}일 후 만료됩니다
            </span>
          </div>
          <p className="text-yellow-700 text-sm mt-1">
            자동 갱신이 설정되어 있지 않습니다. 구독을 갱신하거나 자동 갱신을 활성화해주세요.
          </p>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      {/* 만료 경고 */}
      {getExpiryWarning()}

      {/* 현재 구독 정보 */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">현재 구독</h3>
            <div className="flex items-center space-x-3">
              <span className="text-2xl font-bold text-gray-900">{currentPlan.name}</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`}>
                {getStatusText()}
              </span>
            </div>
            {subscription?.expiresAt && (
              <p className="text-gray-600 mt-2 flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {new Date(subscription.expiresAt).toLocaleDateString('ko-KR')}까지
              </p>
            )}
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              {currentPlan.price === 0 ? '무료' : `₩${currentPlan.price.toLocaleString()}`}
            </div>
            {currentPlan.price > 0 && (
              <div className="text-gray-600">
                {currentPlan.period === 'monthly' ? '/ 월' : '/ 년'}
              </div>
            )}
          </div>
        </div>

        {/* 현재 플랜 기능 */}
        <div className="space-y-3 mb-6">
          <h4 className="font-medium text-gray-900">포함된 기능</h4>
          <div className="space-y-2">
            {currentPlan.features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-gray-700 text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex space-x-3">
          {currentPlan.id === 'free' ? (
            <button
              onClick={onUpgrade}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              업그레이드
            </button>
          ) : (
            <>
              <button
                onClick={onManageSubscription}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
              >
                <Settings className="w-4 h-4" />
                <span>구독 관리</span>
              </button>
              {!isActive && (
                <button
                  onClick={onUpgrade}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  재구독
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* 사용량 정보 */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h4 className="font-medium text-gray-900 mb-4">이번 달 사용량</h4>
        
        <div className="space-y-4">
          {/* 문제 풀이 사용량 */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">문제 풀이</span>
              <span className="text-gray-900">
                {subscription?.usage?.questionsAnswered || 0} / {currentPlan.features.includes('무제한 문제 풀이') ? '무제한' : '90문제'}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ 
                  width: currentPlan.features.includes('무제한 문제 풀이') 
                    ? '100%' 
                    : `${Math.min(((subscription?.usage?.questionsAnswered || 0) / 90) * 100, 100)}%` 
                }}
              ></div>
            </div>
          </div>

          {/* 모의고사 사용량 */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">모의고사</span>
              <span className="text-gray-900">
                {subscription?.usage?.mockExamsTaken || 0} / {currentPlan.features.includes('무제한 모의고사') ? '무제한' : '0회'}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ 
                  width: currentPlan.features.includes('무제한 모의고사') 
                    ? '100%' 
                    : '0%' 
                }}
              ></div>
            </div>
          </div>

          {/* AI 추천 사용량 */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">AI 맞춤 추천</span>
              <span className="text-gray-900">
                {subscription?.usage?.aiRecommendations || 0} / {currentPlan.features.includes('AI 맞춤 문제 추천') ? '무제한' : '0회'}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-purple-600 h-2 rounded-full" 
                style={{ 
                  width: currentPlan.features.includes('AI 맞춤 문제 추천') 
                    ? '100%' 
                    : '0%' 
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* 결제 정보 */}
      {subscription && subscription.planId !== 'free' && (
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-900 flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              결제 정보
            </h4>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">결제 방법</span>
              <span className="text-gray-900">
                {subscription.paymentMethod || '카드 ****1234'}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">다음 결제일</span>
              <span className="text-gray-900">
                {subscription.expiresAt 
                  ? new Date(subscription.expiresAt).toLocaleDateString('ko-KR')
                  : '-'
                }
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">자동 갱신</span>
              <span className={`font-medium ${subscription.autoRenew ? 'text-green-600' : 'text-red-600'}`}>
                {subscription.autoRenew ? '활성' : '비활성'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 업그레이드 추천 */}
      {currentPlan.id === 'free' && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
          <h4 className="font-semibold text-gray-900 mb-2">더 많은 기능을 원하시나요?</h4>
          <p className="text-gray-600 mb-4">
            유료 플랜으로 업그레이드하시면 무제한 문제 풀이, 모의고사, 오답노트 등 더 많은 기능을 이용하실 수 있습니다.
          </p>
          <button
            onClick={onUpgrade}
            className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors"
          >
            플랜 비교해보기
          </button>
        </div>
      )}
    </div>
  );
}