import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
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
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { 
  Trophy, 
  Target, 
  Clock,
  Zap,
  CheckCircle
} from 'lucide-react';

// Chart.js 등록
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // 로그인하지 않은 경우 로그인 페이지로 리다이렉트
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 학습 통계 데이터 (실제로는 Firebase에서 가져올 예정)
  const studyStats = {
    totalStudyTime: 156, // 시간
    questionsAnswered: 2847,
    correctAnswers: 2134,
    currentStreak: 12, // 연속 학습일
    averageScore: 75,
    completedSubjects: 3,
    totalSubjects: 5
  };

  // 과목별 진도 데이터
  const subjectProgress = [
    { name: '소프트웨어설계', progress: 85, color: '#3B82F6' },
    { name: '소프트웨어개발', progress: 72, color: '#10B981' },
    { name: '데이터베이스구축', progress: 91, color: '#8B5CF6' },
    { name: '프로그래밍언어활용', progress: 65, color: '#F59E0B' },
    { name: '정보시스템구축관리', progress: 38, color: '#EF4444' }
  ];

  // 주간 학습 시간 차트 데이터
  const weeklyStudyData = {
    labels: ['월', '화', '수', '목', '금', '토', '일'],
    datasets: [
      {
        label: '학습 시간 (분)',
        data: [120, 95, 140, 180, 160, 200, 85],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // 과목별 정답률 차트 데이터
  const accuracyData = {
    labels: subjectProgress.map(s => s.name),
    datasets: [
      {
        label: '정답률 (%)',
        data: [82, 75, 88, 71, 65],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderWidth: 0,
      },
    ],
  };

  // 학습 분포 도넛 차트 데이터
  const studyDistributionData = {
    labels: ['문제 풀이', '이론 학습', '모의고사', '복습'],
    datasets: [
      {
        data: [45, 25, 20, 10],
        backgroundColor: [
          '#3B82F6',
          '#10B981',
          '#F59E0B',
          '#8B5CF6',
        ],
        borderWidth: 0,
      },
    ],
  };

  // 성취 배지 데이터
  const achievements = [
    { id: 1, name: '첫걸음', description: '첫 문제 해결', icon: '🎯', earned: true },
    { id: 2, name: '연속 학습자', description: '7일 연속 학습', icon: '🔥', earned: true },
    { id: 3, name: '문제 정복자', description: '1000문제 돌파', icon: '💪', earned: true },
    { id: 4, name: '완벽주의자', description: '정답률 90% 달성', icon: '🎖️', earned: false },
    { id: 5, name: '시험 전문가', description: '모의고사 만점', icon: '👑', earned: false },
    { id: 6, name: '마스터', description: '모든 과목 완주', icon: '🏆', earned: false },
  ];

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  useEffect(() => {
    // 데이터 로딩 시뮬레이션
    setTimeout(() => setLoading(false), 1000);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">대시보드를 로딩 중입니다...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* 헤더 */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
            안녕하세요, {user.displayName || user.email?.split('@')[0]}님! 👋
          </h1>
          <p className="text-lg text-gray-600">
            오늘도 목표를 향해 한 걸음 더 나아가요!
          </p>
        </motion.div>

        {/* 주요 통계 카드 */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="bg-white p-6 rounded-xl shadow-lg hover-lift">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary-100 rounded-lg">
                <Clock className="w-6 h-6 text-primary-600" />
              </div>
              <span className="text-2xl font-bold text-primary-600">{studyStats.totalStudyTime}h</span>
            </div>
            <h3 className="font-semibold text-gray-900">총 학습시간</h3>
            <p className="text-sm text-gray-500">이번 달 누적</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg hover-lift">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-success-100 rounded-lg">
                <Target className="w-6 h-6 text-success-600" />
              </div>
              <span className="text-2xl font-bold text-success-600">{studyStats.questionsAnswered}</span>
            </div>
            <h3 className="font-semibold text-gray-900">문제 풀이</h3>
            <p className="text-sm text-gray-500">총 해결한 문제</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg hover-lift">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-warning-100 rounded-lg">
                <Trophy className="w-6 h-6 text-warning-600" />
              </div>
              <span className="text-2xl font-bold text-warning-600">{studyStats.averageScore}%</span>
            </div>
            <h3 className="font-semibold text-gray-900">평균 점수</h3>
            <p className="text-sm text-gray-500">최근 1주일</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg hover-lift">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-error-100 rounded-lg">
                <Zap className="w-6 h-6 text-error-600" />
              </div>
              <span className="text-2xl font-bold text-error-600">{studyStats.currentStreak}</span>
            </div>
            <h3 className="font-semibold text-gray-900">연속 학습</h3>
            <p className="text-sm text-gray-500">일 연속</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* 주간 학습 시간 차트 */}
          <motion.div
            className="bg-white p-6 rounded-xl shadow-lg"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h3 className="text-xl font-semibold text-gray-900 mb-4">📈 주간 학습 시간</h3>
            <Line data={weeklyStudyData} options={chartOptions} />
          </motion.div>

          {/* 과목별 정답률 차트 */}
          <motion.div
            className="bg-white p-6 rounded-xl shadow-lg"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h3 className="text-xl font-semibold text-gray-900 mb-4">📊 과목별 정답률</h3>
            <Bar data={accuracyData} options={chartOptions} />
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* 학습 분포 도넛 차트 */}
          <motion.div
            className="bg-white p-6 rounded-xl shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h3 className="text-xl font-semibold text-gray-900 mb-4">🎯 학습 분포</h3>
            <Doughnut data={studyDistributionData} options={doughnutOptions} />
          </motion.div>

          {/* 과목별 진도 */}
          <motion.div
            className="bg-white p-6 rounded-xl shadow-lg lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <h3 className="text-xl font-semibold text-gray-900 mb-6">📚 과목별 진도</h3>
            <div className="space-y-4">
              {subjectProgress.map((subject, index) => (
                <motion.div
                  key={subject.name}
                  className="flex items-center justify-between"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                >
                  <div className="flex items-center space-x-3 flex-1">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: subject.color }}></div>
                    <span className="font-medium text-gray-900">{subject.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <motion.div
                        className="h-2 rounded-full"
                        style={{ backgroundColor: subject.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${subject.progress}%` }}
                        transition={{ duration: 0.8, delay: 0.7 + index * 0.1 }}
                      ></motion.div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700 w-12">{subject.progress}%</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* 성취 배지 */}
        <motion.div
          className="bg-white p-6 rounded-xl shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-6">🏆 성취 배지</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                className={`p-4 rounded-lg text-center transition-all duration-200 ${
                  achievement.earned 
                    ? 'bg-gradient-to-br from-primary-50 to-primary-100 border border-primary-200' 
                    : 'bg-gray-50 border border-gray-200'
                }`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: achievement.earned ? 1.05 : 1 }}
              >
                <div className={`text-3xl mb-2 ${achievement.earned ? '' : 'grayscale opacity-50'}`}>
                  {achievement.icon}
                </div>
                <h4 className={`font-semibold text-sm mb-1 ${
                  achievement.earned ? 'text-primary-900' : 'text-gray-500'
                }`}>
                  {achievement.name}
                </h4>
                <p className={`text-xs ${
                  achievement.earned ? 'text-primary-700' : 'text-gray-400'
                }`}>
                  {achievement.description}
                </p>
                {achievement.earned && (
                  <CheckCircle className="w-4 h-4 text-success-600 mx-auto mt-2" />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}