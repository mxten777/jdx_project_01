import './App.css';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md mx-auto text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🚀 Vibe Coding
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          바이브코딩 표준 스택이 성공적으로 실행되었습니다!
        </p>
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              ✅ 설치 완료
            </h2>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Vite + React + TypeScript</li>
              <li>• Tailwind CSS</li>
              <li>• Firebase SDK</li>
              <li>• PWA 설정</li>
              <li>• 결제 통합</li>
              <li>• 분석 도구</li>
            </ul>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-700">
              💡 Firebase 환경변수를 설정하면 모든 기능을 사용할 수 있습니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;