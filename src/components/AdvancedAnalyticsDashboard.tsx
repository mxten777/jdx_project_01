import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
} from 'chart.js';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import { 
  TrendingUp, 
  Users, 
  Target, 
  Award,
  Download,
  RefreshCw
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
);

// 분석 데이터 타입 정의
interface AnalyticsData {
  overview: {
    totalUsers: number;
    activeUsers: number;
    completionRate: number;
    averageScore: number;
    studyTime: number;
  };
  userEngagement: {
    dailyActiveUsers: number[];
    sessionDuration: number[];
    pageViews: number[];
    dates: string[];
  };
  learningProgress: {
    subjectScores: { subject: string; score: number; improvement: number }[];
    weeklyProgress: number[];
    difficultyAnalysis: { level: string; count: number; accuracy: number }[];
  };
  contentPerformance: {
    popularContent: { title: string; views: number; rating: number }[];
    dropoffPoints: { step: string; dropoffRate: number }[];
  };
  abTestResults: {
    [experimentId: string]: {
      variants: { [variantId: string]: { participants: number; conversionRate: number } };
    };
  };
}

// Mock 분석 데이터
const mockAnalyticsData: AnalyticsData = {
  overview: {
    totalUsers: 15420,
    activeUsers: 8765,
    completionRate: 78.5,
    averageScore: 82.3,
    studyTime: 450 // 분
  },
  userEngagement: {
    dailyActiveUsers: [1200, 1350, 1180, 1420, 1520, 1380, 1290],
    sessionDuration: [25, 28, 32, 30, 35, 33, 29],
    pageViews: [4500, 4800, 4200, 5100, 5400, 4900, 4600],
    dates: ['10/25', '10/26', '10/27', '10/28', '10/29', '10/30', '10/31']
  },
  learningProgress: {
    subjectScores: [
      { subject: '데이터베이스', score: 85, improvement: 12 },
      { subject: '알고리즘', score: 78, improvement: 8 },
      { subject: '네트워크', score: 82, improvement: 15 },
      { subject: '운영체제', score: 79, improvement: 5 },
      { subject: '소프트웨어공학', score: 88, improvement: 18 }
    ],
    weeklyProgress: [65, 68, 72, 75, 78, 82, 85],
    difficultyAnalysis: [
      { level: '기초', count: 450, accuracy: 92 },
      { level: '중급', count: 320, accuracy: 78 },
      { level: '고급', count: 180, accuracy: 65 }
    ]
  },
  contentPerformance: {
    popularContent: [
      { title: 'SQL 기초 강의', views: 2340, rating: 4.8 },
      { title: '자료구조 완전정복', views: 1980, rating: 4.7 },
      { title: '네트워크 프로토콜', views: 1650, rating: 4.6 },
      { title: '운영체제 심화', views: 1420, rating: 4.5 }
    ],
    dropoffPoints: [
      { step: '회원가입', dropoffRate: 15 },
      { step: '온보딩', dropoffRate: 8 },
      { step: '첫 퀴즈', dropoffRate: 22 },
      { step: '결제', dropoffRate: 35 }
    ]
  },
  abTestResults: {
    'hero-button-color': {
      variants: {
        control: { participants: 1250, conversionRate: 14.96 },
        variant_a: { participants: 625, conversionRate: 17.28 },
        variant_b: { participants: 625, conversionRate: 22.88 }
      }
    }
  }
};

// 지표 카드 컴포넌트
const MetricCard: React.FC<{
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, change, icon, color }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white rounded-xl shadow-md p-6 border border-gray-100"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-600 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        <div className="flex items-center mt-2">
          <span className={`text-sm font-medium ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? '+' : ''}{change}%
          </span>
          <span className="text-gray-500 text-sm ml-1">vs 지난 주</span>
        </div>
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        {icon}
      </div>
    </div>
  </motion.div>
);

// 고급 분석 대시보드 메인 컴포넌트
const AdvancedAnalyticsDashboard: React.FC = () => {
  const [data, setData] = useState<AnalyticsData>(mockAnalyticsData);
  const [timeRange, setTimeRange] = useState('7d');
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = async () => {
    setIsLoading(true);
    // 실제로는 API 호출
    await new Promise(resolve => setTimeout(resolve, 1000));
    setData({ ...mockAnalyticsData });
    setIsLoading(false);
  };

  // 사용자 참여도 차트 데이터
  const engagementChartData = {
    labels: data.userEngagement.dates,
    datasets: [
      {
        label: '일일 활성 사용자',
        data: data.userEngagement.dailyActiveUsers,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: '세션 시간 (분)',
        data: data.userEngagement.sessionDuration,
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  // 과목별 성과 차트 데이터
  const subjectPerformanceData = {
    labels: data.learningProgress.subjectScores.map(s => s.subject),
    datasets: [
      {
        label: '평균 점수',
        data: data.learningProgress.subjectScores.map(s => s.score),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)'
        ],
        borderWidth: 0,
        borderRadius: 8
      }
    ]
  };

  // 난이도별 분석 도넛 차트
  const difficultyAnalysisData = {
    labels: data.learningProgress.difficultyAnalysis.map(d => d.level),
    datasets: [
      {
        data: data.learningProgress.difficultyAnalysis.map(d => d.count),
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
        borderWidth: 0
      }
    ]
  };

  // 레이더 차트 (종합 성과)
  const overallPerformanceData = {
    labels: ['참여도', '완료율', '정확도', '학습시간', '만족도'],
    datasets: [
      {
        label: '현재 성과',
        data: [85, 78, 82, 75, 88],
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: 'rgb(59, 130, 246)',
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(59, 130, 246)'
      },
      {
        label: '목표',
        data: [90, 85, 88, 80, 90],
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: 'rgb(16, 185, 129)',
        pointBackgroundColor: 'rgb(16, 185, 129)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(16, 185, 129)'
      }
    ]
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">고급 분석 대시보드</h1>
            <p className="text-gray-600 mt-2">실시간 학습 데이터와 성과 분석</p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* 필터 */}
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7d">최근 7일</option>
              <option value="30d">최근 30일</option>
              <option value="90d">최근 90일</option>
            </select>
            
            {/* 새로고침 */}
            <button
              onClick={refreshData}
              disabled={isLoading}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              <span>새로고침</span>
            </button>
            
            {/* 내보내기 */}
            <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              <Download size={16} />
              <span>내보내기</span>
            </button>
          </div>
        </div>

        {/* 주요 지표 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="총 사용자"
            value={data.overview.totalUsers.toLocaleString()}
            change={12.5}
            icon={<Users size={24} className="text-white" />}
            color="bg-blue-500"
          />
          <MetricCard
            title="활성 사용자"
            value={data.overview.activeUsers.toLocaleString()}
            change={8.3}
            icon={<TrendingUp size={24} className="text-white" />}
            color="bg-green-500"
          />
          <MetricCard
            title="완료율"
            value={`${data.overview.completionRate}%`}
            change={5.2}
            icon={<Target size={24} className="text-white" />}
            color="bg-orange-500"
          />
          <MetricCard
            title="평균 점수"
            value={`${data.overview.averageScore}점`}
            change={3.8}
            icon={<Award size={24} className="text-white" />}
            color="bg-purple-500"
          />
        </div>

        {/* 차트 그리드 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* 사용자 참여도 트렌드 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">사용자 참여도 트렌드</h3>
            <Line
              data={engagementChartData}
              options={{
                responsive: true,
                interaction: { intersect: false },
                scales: {
                  y: { beginAtZero: true }
                }
              }}
            />
          </motion.div>

          {/* 과목별 성과 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">과목별 평균 점수</h3>
            <Bar
              data={subjectPerformanceData}
              options={{
                responsive: true,
                scales: {
                  y: { beginAtZero: true, max: 100 }
                }
              }}
            />
          </motion.div>

          {/* 난이도별 분석 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">문제 난이도 분포</h3>
            <div className="flex items-center justify-center">
              <div className="w-64 h-64">
                <Doughnut
                  data={difficultyAnalysisData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true
                  }}
                />
              </div>
            </div>
          </motion.div>

          {/* 종합 성과 레이더 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">종합 성과 분석</h3>
            <div className="flex items-center justify-center">
              <div className="w-64 h-64">
                <Radar
                  data={overallPerformanceData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                      r: {
                        beginAtZero: true,
                        max: 100
                      }
                    }
                  }}
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* 상세 테이블 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 인기 콘텐츠 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">인기 학습 콘텐츠</h3>
            <div className="space-y-4">
              {data.contentPerformance.popularContent.map((content, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{content.title}</h4>
                    <p className="text-sm text-gray-600">{content.views.toLocaleString()} 조회수</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-yellow-500">★</span>
                    <span className="font-medium">{content.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* 이탈률 분석 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">단계별 이탈률</h3>
            <div className="space-y-4">
              {data.contentPerformance.dropoffPoints.map((point, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-gray-700">{point.step}</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-red-500 h-2 rounded-full"
                        style={{ width: `${point.dropoffRate}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900">{point.dropoffRate}%</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedAnalyticsDashboard;