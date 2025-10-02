import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import SubscriptionPlans from '../components/SubscriptionPlans';
import SubscriptionStatus from '../components/SubscriptionStatus';
import { type SubscriptionPlan, type UserSubscription } from '../types/subscription';
import { ArrowLeft, Crown } from 'lucide-react';

export default function SubscriptionPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [showPlans, setShowPlans] = useState(false);

  // 사용자 구독 정보 로드
  useEffect(() => {
    if (user) {
      loadUserSubscription();
    }
  }, [user]);

  const loadUserSubscription = async () => {
    try {
      // 실제 구현에서는 Firebase에서 구독 정보를 가져옴
      // 현재는 데모 데이터로 시뮬레이션
      const mockSubscription: UserSubscription = {
        id: 'sub_demo_001',
        userId: user?.uid || 'demo_user',
        planId: 'free',
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30일 후
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        autoRenew: false,
        paymentMethod: '',
        usage: {
          questionsAnswered: 15,
          mockExamsTaken: 0,
          aiRecommendations: 0,
          resetDate: new Date()
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      setSubscription(mockSubscription);
    } catch (error) {
      console.error('구독 정보 로드 실패:', error);
    }
  };

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    if (loading) return;

    setLoading(true);
    
    try {
      if (plan.id === 'free') {
        // 무료 플랜으로 다운그레이드
        await handleDowngradeToFree();
      } else {
        // 유료 플랜 구독
        await handleUpgradeToPaid(plan);
      }
    } catch (error) {
      console.error('플랜 변경 실패:', error);
      alert('플랜 변경에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradeToPaid = async (plan: SubscriptionPlan) => {
    // 실제 구현에서는 결제 프로세스를 시작
    const confirmed = confirm(`${plan.name} 플랜으로 업그레이드하시겠습니까?\n월 ₩${plan.price.toLocaleString()}이 청구됩니다.`);
    
    if (confirmed) {
      // 결제 처리 시뮬레이션
      await simulatePayment(plan);
      
      // 구독 정보 업데이트
      const updatedSubscription: UserSubscription = {
        ...subscription!,
        planId: plan.id,
        status: 'active',
        autoRenew: true,
        paymentMethod: 'card',
        updatedAt: new Date()
      };
      
      setSubscription(updatedSubscription);
      setShowPlans(false);
      
      alert(`${plan.name} 플랜으로 업그레이드가 완료되었습니다!`);
    }
  };

  const handleDowngradeToFree = async () => {
    const confirmed = confirm('무료 플랜으로 변경하시겠습니까?\n일부 기능이 제한됩니다.');
    
    if (confirmed) {
      const updatedSubscription: UserSubscription = {
        ...subscription!,
        planId: 'free',
        status: 'active',
        autoRenew: false,
        paymentMethod: '',
        updatedAt: new Date()
      };
      
      setSubscription(updatedSubscription);
      setShowPlans(false);
      
      alert('무료 플랜으로 변경되었습니다.');
    }
  };

  const simulatePayment = async (plan: SubscriptionPlan) => {
    // 결제 처리 시뮬레이션 (실제로는 Toss Payments, Stripe 등 사용)
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`결제 완료: ${plan.name} - ₩${plan.price}`);
        resolve(true);
      }, 2000);
    });
  };

  const handleManageSubscription = () => {
    setShowPlans(true);
  };

  const handleUpgrade = () => {
    setShowPlans(true);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <Crown className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">로그인이 필요합니다</h2>
          <p className="text-gray-600 mb-6">구독 관리를 위해 먼저 로그인해주세요.</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            로그인하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">구독 관리</h1>
                <p className="text-gray-600">플랜 관리 및 결제 정보를 확인하세요</p>
              </div>
            </div>
            
            {subscription && subscription.planId !== 'free' && !showPlans && (
              <button
                onClick={() => setShowPlans(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                플랜 변경
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {showPlans ? (
          <div>
            <div className="mb-6">
              <button
                onClick={() => setShowPlans(false)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                ← 구독 현황으로 돌아가기
              </button>
            </div>
            <SubscriptionPlans
              currentPlan={subscription?.planId}
              onSelectPlan={handleSelectPlan}
              loading={loading}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 구독 현황 (메인 컬럼) */}
            <div className="lg:col-span-2">
              <SubscriptionStatus
                subscription={subscription}
                onManageSubscription={handleManageSubscription}
                onUpgrade={handleUpgrade}
              />
            </div>

            {/* 사이드바 */}
            <div className="space-y-6">
              {/* 빠른 액션 */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4">빠른 액션</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setShowPlans(true)}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <div className="font-medium text-gray-900">플랜 비교</div>
                    <div className="text-sm text-gray-600">모든 플랜의 기능을 비교해보세요</div>
                  </button>
                  
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <div className="font-medium text-gray-900">학습 통계</div>
                    <div className="text-sm text-gray-600">나의 학습 진도를 확인하세요</div>
                  </button>
                  
                  <button
                    onClick={() => navigate('/quiz')}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <div className="font-medium text-gray-900">문제 풀이</div>
                    <div className="text-sm text-gray-600">바로 문제를 풀어보세요</div>
                  </button>
                </div>
              </div>

              {/* 고객 지원 */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4">고객 지원</h3>
                <div className="space-y-3">
                  <div className="text-sm text-gray-600">
                    구독 관련 문의사항이 있으시면 언제든지 연락주세요.
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm">
                      <span className="font-medium text-gray-900">이메일:</span>
                      <span className="text-gray-600 ml-2">support@example.com</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium text-gray-900">전화:</span>
                      <span className="text-gray-600 ml-2">02-1234-5678</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium text-gray-900">운영시간:</span>
                      <span className="text-gray-600 ml-2">평일 9:00-18:00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}