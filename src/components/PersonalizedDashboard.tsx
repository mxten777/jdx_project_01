import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useExperiment } from '../contexts/ABTestContext';
import { 
  Settings, 
  Bell, 
  Star, 
  TrendingUp, 
  Award,
  Clock,
  Target,
  BookOpen,
  Activity
} from 'lucide-react';

// 사용자 프로필 타입
interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  level: number;
  xp: number;
  streak: number;
  preferences: {
    studyGoal: number; // 일일 학습 목표 (분)
    reminderTime: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    subjects: string[];
  };
  stats: {
    totalStudyTime: number;
    completedQuizzes: number;
    accuracy: number;
    currentStreak: number;
    longestStreak: number;
  };
}

// 위젯 타입 정의
interface DashboardWidget {
  id: string;
  type: 'progress' | 'stats' | 'goals' | 'achievements' | 'schedule' | 'recent';
  title: string;
  size: 'small' | 'medium' | 'large';
  position: { x: number; y: number };
  isVisible: boolean;
  data?: any;
}

// Mock 사용자 데이터
const mockUserProfile: UserProfile = {
  id: 'user-123',
  name: '김정보',
  email: 'kim@example.com',
  level: 15,
  xp: 2450,
  streak: 7,
  preferences: {
    studyGoal: 60,
    reminderTime: '19:00',
    difficulty: 'intermediate',
    subjects: ['네트워크', '데이터베이스', '프로그래밍']
  },
  stats: {
    totalStudyTime: 1240,
    completedQuizzes: 87,
    accuracy: 78.5,
    currentStreak: 7,
    longestStreak: 15
  }
};

const PersonalizedDashboard: React.FC = () => {
  const [userProfile] = useState<UserProfile>(mockUserProfile);
  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
  const [isCustomizing, setIsCustomizing] = useState(false);
  
  // A/B 테스트 실험
  const { config, track } = useExperiment('dashboard-layout');

  // 기본 위젯 설정
  const defaultWidgets: DashboardWidget[] = [
    {
      id: 'progress',
      type: 'progress',
      title: '학습 진도',
      size: 'large',
      position: { x: 0, y: 0 },
      isVisible: true
    },
    {
      id: 'daily-goal',
      type: 'goals',
      title: '오늘의 목표',
      size: 'medium',
      position: { x: 2, y: 0 },
      isVisible: true
    },
    {
      id: 'achievements',
      type: 'achievements',
      title: '최근 성취',
      size: 'medium',
      position: { x: 0, y: 1 },
      isVisible: true
    },
    {
      id: 'stats',
      type: 'stats',
      title: '통계',
      size: 'medium',
      position: { x: 2, y: 1 },
      isVisible: true
    }
  ];

  useEffect(() => {
    setWidgets(defaultWidgets);
    track('dashboard_view');
  }, [track]);

  // 위젯 렌더링
  const renderWidget = (widget: DashboardWidget) => {
    const cardClass = config.cardStyle || 'shadow-md';
    
    switch (widget.type) {
      case 'progress':
        return (
          <motion.div
            key={widget.id}
            className={`bg-white rounded-xl p-6 ${cardClass}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">학습 진도</h3>
              <TrendingUp className="text-blue-500" size={20} />
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>레벨 {userProfile.level}</span>
                  <span>{userProfile.xp}/3000 XP</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(userProfile.xp / 3000) * 100}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                </div>
              </div>
              
              {config.showProgressRing && (
                <div className="flex justify-center">
                  <div className="relative w-24 h-24">
                    <svg className="transform -rotate-90 w-24 h-24">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        stroke="#e5e7eb"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <motion.circle
                        cx="48"
                        cy="48"
                        r="40"
                        stroke="#3b82f6"
                        strokeWidth="8"
                        fill="transparent"
                        strokeLinecap="round"
                        initial={{ strokeDasharray: "0 251.2" }}
                        animate={{ 
                          strokeDasharray: `${(userProfile.xp / 3000) * 251.2} 251.2` 
                        }}
                        transition={{ duration: 2, ease: "easeOut" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-700">
                        {Math.round((userProfile.xp / 3000) * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        );
        
      case 'goals':
        return (
          <motion.div
            key={widget.id}
            className={`bg-white rounded-xl p-6 ${cardClass}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">오늘의 목표</h3>
              <Target className="text-green-500" size={20} />
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Clock className="text-blue-500" size={16} />
                <div className="flex-1">
                  <div className="flex justify-between text-sm">
                    <span>학습 시간</span>
                    <span>45/{userProfile.preferences.studyGoal}분</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${(45 / userProfile.preferences.studyGoal) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <BookOpen className="text-purple-500" size={16} />
                <div className="flex-1">
                  <div className="flex justify-between text-sm">
                    <span>퀴즈 완료</span>
                    <span>3/5개</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: '60%' }} />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );
        
      case 'achievements':
        return (
          <motion.div
            key={widget.id}
            className={`bg-white rounded-xl p-6 ${cardClass}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">최근 성취</h3>
              <Award className="text-yellow-500" size={20} />
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Star className="text-yellow-500" size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium">연속 학습 7일 달성!</p>
                  <p className="text-xs text-gray-500">2시간 전</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Activity className="text-blue-500" size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium">정확도 80% 달성</p>
                  <p className="text-xs text-gray-500">어제</p>
                </div>
              </div>
            </div>
          </motion.div>
        );
        
      case 'stats':
        return (
          <motion.div
            key={widget.id}
            className={`bg-white rounded-xl p-6 ${cardClass}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">통계</h3>
              <Activity className="text-indigo-500" size={20} />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {userProfile.stats.completedQuizzes}
                </div>
                <div className="text-xs text-gray-500">완료한 퀴즈</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {userProfile.stats.accuracy}%
                </div>
                <div className="text-xs text-gray-500">평균 정확도</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {Math.round(userProfile.stats.totalStudyTime / 60)}h
                </div>
                <div className="text-xs text-gray-500">총 학습시간</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {userProfile.stats.longestStreak}
                </div>
                <div className="text-xs text-gray-500">최장 연속일</div>
              </div>
            </div>
          </motion.div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              안녕하세요, {userProfile.name}님! 👋
            </h1>
            <p className="text-gray-600 mt-1">
              오늘도 학습 목표를 향해 나아가세요
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100">
              <Bell size={20} />
            </button>
            
            <button
              onClick={() => setIsCustomizing(!isCustomizing)}
              className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* 위젯 그리드 */}
        <div className={`
          grid gap-6
          ${config.layout === 'cards' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'}
        `}>
          <AnimatePresence>
            {widgets
              .filter(widget => widget.isVisible)
              .map(widget => renderWidget(widget))}
          </AnimatePresence>
        </div>

        {/* 커스터마이징 패널 */}
        <AnimatePresence>
          {isCustomizing && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-6"
            >
              <div className="max-w-7xl mx-auto">
                <h3 className="text-lg font-semibold mb-4">대시보드 커스터마이징</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {widgets.map(widget => (
                    <div
                      key={widget.id}
                      className="p-3 border rounded-lg flex items-center justify-between"
                    >
                      <span className="text-sm">{widget.title}</span>
                      <button
                        onClick={() => {
                          setWidgets(prev => prev.map(w => 
                            w.id === widget.id 
                              ? { ...w, isVisible: !w.isVisible }
                              : w
                          ));
                        }}
                        className={`w-4 h-4 rounded ${
                          widget.isVisible ? 'bg-blue-500' : 'bg-gray-300'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PersonalizedDashboard;