import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QuizComponent from '../components/QuizComponent';
import { BookOpen, Trophy, Target, Clock } from 'lucide-react';

export default function QuizPage() {
  const navigate = useNavigate();
  const [quizStarted, setQuizStarted] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [quizResults, setQuizResults] = useState<any>(null);

  const subjects = [
    { id: 'all', name: '전체 과목', description: '모든 과목에서 랜덤 출제' },
    { id: '소프트웨어설계', name: '소프트웨어설계', description: '요구사항 확인, UML, 설계 등' },
    { id: '소프트웨어개발', name: '소프트웨어개발', description: '데이터 입출력, 통합 구현 등' },
    { id: '데이터베이스구축', name: '데이터베이스구축', description: 'SQL, 정규화, 모델링 등' },
    { id: '프로그래밍언어활용', name: '프로그래밍언어활용', description: '자료구조, 알고리즘 등' },
    { id: '정보시스템구축관리', name: '정보시스템구축관리', description: '프로젝트 관리, 보안 등' }
  ];

  const handleStartQuiz = (subject: string) => {
    setSelectedSubject(subject);
    setQuizStarted(true);
  };

  const handleQuizComplete = (results: any) => {
    setQuizResults(results);
    setQuizStarted(false);
    
    // 결과를 로컬 스토리지에 저장 (나중에 Firebase로 대체)
    const savedResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
    savedResults.push({
      ...results,
      subject: selectedSubject,
      date: new Date().toISOString()
    });
    localStorage.setItem('quizResults', JSON.stringify(savedResults));
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (percentage: number) => {
    if (percentage >= 90) return '🎉 완벽해요!';
    if (percentage >= 80) return '👍 잘했어요!';
    if (percentage >= 60) return '📚 조금 더 공부해요!';
    return '💪 더 열심히 해봅시다!';
  };

  // 퀴즈 진행 중
  if (quizStarted) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <button
              onClick={() => setQuizStarted(false)}
              className="text-blue-600 hover:text-blue-700 mb-4"
            >
              ← 돌아가기
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {selectedSubject === 'all' ? '전체 과목' : selectedSubject} 학습
            </h1>
          </div>
          
          <QuizComponent onComplete={handleQuizComplete} />
        </div>
      </div>
    );
  }

  // 퀴즈 결과 화면
  if (quizResults) {
    const percentage = Math.round((quizResults.correctAnswers / quizResults.totalQuestions) * 100);
    
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="mb-6">
              <Trophy className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">퀴즈 완료!</h1>
              <p className="text-gray-600">{getScoreMessage(percentage)}</p>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-blue-50 p-6 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {quizResults.correctAnswers}
                </div>
                <div className="text-sm text-blue-800">정답 수</div>
              </div>
              
              <div className="bg-green-50 p-6 rounded-lg">
                <div className={`text-3xl font-bold mb-2 ${getScoreColor(percentage)}`}>
                  {percentage}%
                </div>
                <div className="text-sm text-green-800">정답률</div>
              </div>
              
              <div className="bg-purple-50 p-6 rounded-lg">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {quizResults.totalQuestions}
                </div>
                <div className="text-sm text-purple-800">전체 문제</div>
              </div>
              
              <div className="bg-orange-50 p-6 rounded-lg">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  {Math.floor(quizResults.timeSpent / 60)}분
                </div>
                <div className="text-sm text-orange-800">소요 시간</div>
              </div>
            </div>

            <div className="space-y-4">
              <button
                onClick={() => setQuizResults(null)}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                다시 학습하기
              </button>
              
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                대시보드로 이동
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 메인 퀴즈 선택 화면
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            📚 정보처리기사 학습
          </h1>
          <p className="text-lg text-gray-600">
            과목을 선택하여 학습을 시작하세요
          </p>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg text-center">
            <BookOpen className="w-12 h-12 mx-auto text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">1,200+</h3>
            <p className="text-gray-600">기출문제</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg text-center">
            <Target className="w-12 h-12 mx-auto text-green-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">5개 과목</h3>
            <p className="text-gray-600">전 영역 커버</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg text-center">
            <Clock className="w-12 h-12 mx-auto text-purple-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">실시간</h3>
            <p className="text-gray-600">학습 분석</p>
          </div>
        </div>

        {/* 과목 선택 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div
              key={subject.id}
              className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow cursor-pointer group"
              onClick={() => handleStartQuiz(subject.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {subject.name}
                </h3>
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <BookOpen size={16} className="text-blue-600" />
                </div>
              </div>
              
              <p className="text-gray-600 text-sm mb-4">
                {subject.description}
              </p>
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  {subject.id === 'all' ? '전체' : '과목별'} 학습
                </span>
                <span className="text-blue-600 font-medium group-hover:text-blue-700">
                  시작하기 →
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* 학습 팁 */}
        <div className="mt-12 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8 rounded-xl">
          <h3 className="text-2xl font-bold mb-4">💡 학습 팁</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">효과적인 학습법</h4>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• 매일 꾸준히 30분씩 학습하기</li>
                <li>• 틀린 문제는 오답노트에 정리하기</li>
                <li>• 약한 과목을 집중적으로 공부하기</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">시험 전략</h4>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• 모의고사로 실전 감각 기르기</li>
                <li>• 시간 관리 연습하기</li>
                <li>• 최신 기출문제 위주로 학습하기</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}