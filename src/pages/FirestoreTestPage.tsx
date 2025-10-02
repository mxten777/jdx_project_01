import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserService, SubjectService, QuestionService, LearningProgressService } from '../lib/firestore';
import { Database, Plus, Play, BarChart3 } from 'lucide-react';

export default function FirestoreTestPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [userStats, setUserStats] = useState<any>(null);

  const addResult = (message: string, data?: any) => {
    setResults(prev => [...prev, { 
      message, 
      data, 
      timestamp: new Date().toLocaleTimeString() 
    }]);
  };

  // 1. 사용자 정보 Firestore에 저장
  const testCreateUser = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      const userData = await UserService.createOrUpdateUser(user);
      addResult('✅ 사용자 정보 저장 성공', userData);
    } catch (error) {
      addResult('❌ 사용자 정보 저장 실패', error);
    }
    
    setLoading(false);
  };

  // 2. 기본 과목 데이터 생성
  const testCreateSubjects = async () => {
    setLoading(true);
    
    try {
      await SubjectService.initializeDefaultSubjects();
      addResult('✅ 기본 과목 데이터 생성 성공');
      
      // 생성된 과목 조회
      const subjects = await SubjectService.getAllSubjects();
      addResult('📚 생성된 과목 목록', subjects);
    } catch (error) {
      addResult('❌ 과목 데이터 생성 실패', error);
    }
    
    setLoading(false);
  };

  // 3. 샘플 문제 데이터 생성
  const testCreateQuestions = async () => {
    setLoading(true);
    
    try {
      await QuestionService.createSampleQuestions();
      addResult('✅ 샘플 문제 데이터 생성 성공');
      
      // 생성된 문제 조회
      const questions = await QuestionService.getRandomQuestions(5);
      addResult('📝 생성된 문제 목록', questions);
    } catch (error) {
      addResult('❌ 문제 데이터 생성 실패', error);
    }
    
    setLoading(false);
  };

  // 4. 사용자 통계 조회
  const testGetUserStats = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      const stats = await LearningProgressService.getUserStats(user.uid);
      setUserStats(stats);
      addResult('✅ 사용자 통계 조회 성공', stats);
    } catch (error) {
      addResult('❌ 사용자 통계 조회 실패', error);
    }
    
    setLoading(false);
  };

  // 5. 전체 초기화 (순서대로 실행)
  const initializeAllData = async () => {
    setResults([]);
    setLoading(true);
    
    try {
      // 1. 사용자 정보 저장
      if (user) {
        await UserService.createOrUpdateUser(user);
        addResult('1️⃣ 사용자 정보 저장 완료');
      }
      
      // 2. 과목 데이터 생성
      await SubjectService.initializeDefaultSubjects();
      addResult('2️⃣ 과목 데이터 생성 완료');
      
      // 3. 샘플 문제 생성
      await QuestionService.createSampleQuestions();
      addResult('3️⃣ 샘플 문제 생성 완료');
      
      // 4. 통계 조회
      if (user) {
        const stats = await LearningProgressService.getUserStats(user.uid);
        setUserStats(stats);
        addResult('4️⃣ 초기 통계 생성 완료');
      }
      
      addResult('🎉 모든 초기 데이터 설정 완료!');
      
    } catch (error) {
      addResult('❌ 초기화 중 오류 발생', error);
    }
    
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Database className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Firestore 연동 테스트</h1>
            <p className="text-gray-600">Firebase Firestore 데이터베이스 연동 상태를 확인합니다</p>
          </div>
        </div>

        {!user && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800">로그인이 필요합니다. 먼저 로그인해주세요.</p>
          </div>
        )}

        {/* 테스트 버튼들 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <button
            onClick={initializeAllData}
            disabled={loading || !user}
            className="flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-5 h-5" />
            <span>전체 초기화</span>
          </button>

          <button
            onClick={testCreateUser}
            disabled={loading || !user}
            className="flex items-center justify-center space-x-2 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            <span>사용자 저장</span>
          </button>

          <button
            onClick={testCreateSubjects}
            disabled={loading}
            className="flex items-center justify-center space-x-2 bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            <span>과목 생성</span>
          </button>

          <button
            onClick={testCreateQuestions}
            disabled={loading}
            className="flex items-center justify-center space-x-2 bg-orange-600 text-white py-3 px-4 rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            <span>문제 생성</span>
          </button>

          <button
            onClick={testGetUserStats}
            disabled={loading || !user}
            className="flex items-center justify-center space-x-2 bg-indigo-600 text-white py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <BarChart3 className="w-5 h-5" />
            <span>통계 조회</span>
          </button>
        </div>

        {/* 사용자 통계 표시 */}
        {userStats && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">현재 사용자 통계</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{userStats.totalQuestionsAnswered}</div>
                <div className="text-sm text-gray-600">총 푼 문제 수</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{userStats.overallAccuracy.toFixed(1)}%</div>
                <div className="text-sm text-gray-600">전체 정답률</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{userStats.studyStreak}</div>
                <div className="text-sm text-gray-600">연속 학습일</div>
              </div>
            </div>
          </div>
        )}

        {/* 테스트 결과 로그 */}
        <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto">
          <h3 className="text-white font-semibold mb-3">실행 로그</h3>
          {loading && (
            <div className="text-yellow-400 mb-2">⏳ 처리 중...</div>
          )}
          {results.length === 0 && !loading && (
            <div className="text-gray-400">테스트 버튼을 클릭하여 Firestore 연동을 확인하세요.</div>
          )}
          {results.map((result, index) => (
            <div key={index} className="mb-3 p-2 bg-gray-800 rounded text-sm">
              <div className="text-gray-300">[{result.timestamp}]</div>
              <div className="text-white">{result.message}</div>
              {result.data && (
                <pre className="text-gray-400 text-xs mt-1 overflow-x-auto">
                  {JSON.stringify(result.data, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 text-sm text-gray-600">
          <p><strong>💡 사용 방법:</strong></p>
          <ol className="list-decimal list-inside space-y-1 mt-2">
            <li>먼저 <strong>"전체 초기화"</strong> 버튼을 클릭하여 모든 기본 데이터를 생성하세요.</li>
            <li>개별 테스트 버튼들로 각 기능을 따로 테스트할 수 있습니다.</li>
            <li>Firebase Console에서 생성된 데이터를 확인해보세요.</li>
            <li>로그 창에서 실행 결과와 오류를 확인할 수 있습니다.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}