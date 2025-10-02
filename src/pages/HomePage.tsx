import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  TrendingUp, 
  Award, 
  Users, 
  CheckCircle, 
  Star, 
  Play,
  BarChart3,
  Target,
  Zap,
  Trophy,
  ChevronRight
} from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();

  const features = [
    {
      icon: <BookOpen className="w-8 h-8 text-blue-600" />,
      title: '체계적인 학습',
      description: '정보처리기사 시험에 최적화된 과목별 학습 과정'
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-green-600" />,
      title: '실시간 진도 추적',
      description: '개인별 학습 진도와 성취도를 실시간으로 확인'
    },
    {
      icon: <Target className="w-8 h-8 text-purple-600" />,
      title: 'AI 맞춤 학습',
      description: '취약 영역 분석을 통한 개인 맞춤형 문제 추천'
    },
    {
      icon: <Award className="w-8 h-8 text-yellow-600" />,
      title: '모의고사 시스템',
      description: '실제 시험과 동일한 환경의 모의고사로 실전 대비'
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-indigo-600" />,
      title: '상세한 분석',
      description: '과목별, 단원별 상세 분석으로 효율적인 학습'
    },
    {
      icon: <Users className="w-8 h-8 text-pink-600" />,
      title: '학습 커뮤니티',
      description: '동료 학습자들과 함께하는 스터디 그룹'
    }
  ];

  const stats = [
    { number: '10,000+', label: '누적 사용자', icon: <Users className="w-6 h-6" /> },
    { number: '5,000+', label: '문제 데이터베이스', icon: <BookOpen className="w-6 h-6" /> },
    { number: '95%', label: '합격률', icon: <Award className="w-6 h-6" /> },
    { number: '4.8/5', label: '사용자 만족도', icon: <Star className="w-6 h-6" /> }
  ];

  const subjects = [
    { name: '소프트웨어 설계', progress: 75, color: 'bg-blue-500' },
    { name: '소프트웨어 개발', progress: 60, color: 'bg-green-500' },
    { name: '데이터베이스 구축', progress: 40, color: 'bg-purple-500' },
    { name: '프로그래밍 언어 활용', progress: 85, color: 'bg-yellow-500' },
    { name: '정보시스템 구축관리', progress: 30, color: 'bg-pink-500' }
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-purple-50 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div 
              className="inline-flex items-center px-4 py-2 bg-primary-100 text-primary-800 rounded-full text-sm font-semibold mb-6 shadow-sm"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Trophy className="w-4 h-4 mr-2" />
              정보처리기사 합격의 지름길
            </motion.div>
            
            <motion.h1 
              className="text-6xl font-extrabold text-gray-900 mb-6 tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <span className="bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                바이브 에듀
              </span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed font-medium"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              AI 기반 맞춤형 학습으로 정보처리기사 자격증을 효율적으로 취득하세요.
              <br />
              <span className="text-lg text-gray-500 font-normal">5,000개 이상의 기출문제와 실전 모의고사로 완벽 대비</span>
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              {user ? (
                <>
                  <Link
                    to="/quiz"
                    className="inline-flex items-center px-8 py-4 text-lg font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus:ring-4 focus:ring-primary-200"
                  >
                    <Play className="w-6 h-6 mr-2" />
                    학습 시작하기
                  </Link>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center px-8 py-4 text-lg font-semibold text-secondary-700 bg-white border-2 border-secondary-300 rounded-xl hover:bg-secondary-50 transition-all duration-300 focus:ring-4 focus:ring-secondary-200"
                  >
                    <BarChart3 className="w-6 h-6 mr-2" />
                    대시보드
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex items-center px-8 py-4 text-lg font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus:ring-4 focus:ring-primary-200"
                  >
                    <Play className="w-6 h-6 mr-2" />
                    무료로 시작하기
                  </Link>
                  <Link
                    to="/quiz"
                    className="inline-flex items-center px-8 py-4 text-lg font-semibold text-gray-700 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200"
                  >
                    <BookOpen className="w-6 h-6 mr-2" />
                    둘러보기
                  </Link>
                </>
              )}
            </motion.div>
          </motion.div>

          {/* 통계 섹션 */}
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {stats.map((stat, index) => (
              <motion.div 
                key={index} 
                className="text-center hover-lift"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg mb-4 text-primary-600">
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 과목별 진도 미리보기 */}
      {user && (
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">나의 학습 진도</h2>
              <p className="text-gray-600">과목별 학습 진행 상황을 한눈에 확인하세요</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subjects.map((subject, index) => (
                <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">{subject.name}</h3>
                    <span className="text-sm text-gray-500">{subject.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${subject.color} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${subject.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="text-center mt-8">
              <Link
                to="/dashboard"
                className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
              >
                자세한 분석 보기
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 주요 기능 섹션 */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              왜 바이브 에듀인가?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              단순한 문제 풀이를 넘어, AI 기반 맞춤형 학습으로 효율적인 합격을 도와드립니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-white rounded-xl p-8 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 group hover:border-blue-200"
              >
                <div className="flex items-center justify-center w-16 h-16 bg-gray-50 rounded-xl mb-6 group-hover:bg-blue-50 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA 섹션 */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            지금 시작하여 합격의 꿈을 현실로
          </h2>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            수많은 합격생들이 선택한 바이브 에듀와 함께 정보처리기사 자격증에 도전하세요.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            {!user && (
              <Link
                to="/login"
                className="inline-flex items-center px-8 py-4 text-lg font-semibold text-blue-600 bg-white rounded-xl hover:bg-gray-50 transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                <Zap className="w-6 h-6 mr-2" />
                무료로 시작하기
              </Link>
            )}
            
            <Link
              to="/subscription"
              className="inline-flex items-center px-8 py-4 text-lg font-semibold text-white border-2 border-white rounded-xl hover:bg-white hover:text-blue-600 transition-all duration-200"
            >
              <Award className="w-6 h-6 mr-2" />
              프리미엄 플랜 보기
            </Link>
          </div>
          
          <div className="mt-8 flex items-center justify-center space-x-8 text-blue-100">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>7일 무료 체험</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>언제든 해지 가능</span>
            </div>
          </div>
        </div>
      </section>

      {/* 기술 스택 정보 (하단) */}
      <section className="py-12 px-4 bg-gray-50 border-t">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-gray-500 mb-4">
            Powered by Modern Tech Stack
          </p>
          <div className="flex flex-wrap justify-center items-center space-x-6 text-xs text-gray-400">
            <span>Vite + React + TypeScript</span>
            <span>•</span>
            <span>Firebase + Firestore</span>
            <span>•</span>
            <span>Tailwind CSS</span>
            <span>•</span>
            <span>Vercel</span>
          </div>
        </div>
      </section>
    </div>
  );
}