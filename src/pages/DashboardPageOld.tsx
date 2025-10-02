import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ServiceFactory } from '../lib/database';
import { Analytics } from '../lib/analytics';
import { 
  Users, 
  Calendar, 
  CreditCard, 
  BarChart3, 
  Settings,
  Bell,
  TrendingUp,
  DollarSign
} from 'lucide-react';

export default function DashboardPage() {
  const { user, tenantId, claims } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    activeSubscriptions: 0
  });
  const [loading, setLoading] = useState(true);

  // 로그인하지 않은 경우 로그인 페이지로 리다이렉트
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    // 페이지뷰 추적
    Analytics.trackPageView('/dashboard', 'Dashboard');

    // 대시보드 데이터 로드
    const loadDashboardData = async () => {
      if (!tenantId) return;

      try {
        const services = ServiceFactory.getServices(tenantId);
        
        // 병렬로 데이터 조회
        const [users, bookings, payments] = await Promise.all([
          services.user.query('users'),
          services.booking.query('bookings'),
          services.payment.query('payments')
        ]);

        // 통계 계산
        const totalRevenue = payments
          .filter((p: any) => p.status === 'completed')
          .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

        setStats({
          totalUsers: users.length,
          totalBookings: bookings.length,
          totalRevenue,
          activeSubscriptions: payments.filter((p: any) => p.status === 'active').length
        });
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [tenantId]);

  const statCards = [
    {
      title: '총 사용자',
      value: stats.totalUsers.toLocaleString(),
      icon: <Users className="w-8 h-8 text-blue-600" />,
      color: 'blue'
    },
    {
      title: '총 예약',
      value: stats.totalBookings.toLocaleString(),
      icon: <Calendar className="w-8 h-8 text-green-600" />,
      color: 'green'
    },
    {
      title: '총 수익',
      value: `₩${stats.totalRevenue.toLocaleString()}`,
      icon: <DollarSign className="w-8 h-8 text-yellow-600" />,
      color: 'yellow'
    },
    {
      title: '활성 구독',
      value: stats.activeSubscriptions.toLocaleString(),
      icon: <TrendingUp className="w-8 h-8 text-purple-600" />,
      color: 'purple'
    }
  ];

  const quickActions = [
    {
      title: '예약 관리',
      description: '새로운 예약을 추가하거나 기존 예약을 관리합니다',
      icon: <Calendar className="w-6 h-6" />,
      action: () => console.log('예약 관리')
    },
    {
      title: '결제 내역',
      description: '결제 내역과 수익을 확인합니다',
      icon: <CreditCard className="w-6 h-6" />,
      action: () => console.log('결제 내역')
    },
    {
      title: '분석 보고서',
      description: '상세한 분석과 리포트를 확인합니다',
      icon: <BarChart3 className="w-6 h-6" />,
      action: () => console.log('분석 보고서')
    },
    {
      title: '설정',
      description: '시스템 설정과 환경을 관리합니다',
      icon: <Settings className="w-6 h-6" />,
      action: () => console.log('설정')
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">대시보드</h1>
          <p className="text-gray-600 mt-1">
            안녕하세요, {user.displayName || user.email}님!
          </p>
          {tenantId && (
            <p className="text-sm text-gray-500 mt-1">
              테넌트: {tenantId} | 권한: {claims?.role || 'user'}
            </p>
          )}
        </div>
        <button className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors">
          <Bell size={20} />
          <span>알림</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-50`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow text-left group"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 rounded-lg bg-gray-100 group-hover:bg-primary-100 transition-colors">
                {action.icon}
              </div>
              <h3 className="font-semibold text-gray-900">{action.title}</h3>
            </div>
            <p className="text-sm text-gray-600">{action.description}</p>
          </button>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">최근 활동</h2>
        <div className="space-y-4">
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">새로운 사용자 등록</p>
              <p className="text-sm text-gray-600">5분 전</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">결제 완료</p>
              <p className="text-sm text-gray-600">15분 전</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">새로운 예약</p>
              <p className="text-sm text-gray-600">1시간 전</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}