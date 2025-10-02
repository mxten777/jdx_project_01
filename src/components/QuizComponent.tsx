import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, ArrowRight, ArrowLeft } from 'lucide-react';

// 임시 문제 데이터 (나중에 Firebase에서 가져올 예정)
const sampleQuestions = [
  {
    id: '1',
    subject: '소프트웨어설계',
    year: 2024,
    session: '1회',
    questionNumber: 1,
    questionText: '소프트웨어 생명주기 모델 중 폭포수 모델(Waterfall Model)의 특징으로 가장 적절한 것은?',
    options: [
      { id: 0, text: '각 단계가 순차적으로 진행되며 이전 단계로 되돌아가기 어렵다.' },
      { id: 1, text: '프로토타입을 반복적으로 개발하여 요구사항을 명확히 한다.' },
      { id: 2, text: '짧은 주기로 반복개발을 수행하여 위험요소를 최소화한다.' },
      { id: 3, text: '사용자의 요구사항 변경에 유연하게 대응할 수 있다.' }
    ],
    correctAnswer: 0,
    explanation: '폭포수 모델은 각 단계가 순차적으로 진행되며, 한 단계가 완료되면 다음 단계로 넘어가는 구조로 이전 단계로 되돌아가기 어려운 특징이 있습니다.',
    difficulty: 'easy' as const,
    tags: ['소프트웨어공학', '생명주기']
  },
  {
    id: '2',
    subject: '소프트웨어설계',
    year: 2024,
    session: '1회',
    questionNumber: 2,
    questionText: 'UML 다이어그램 중 객체들 간의 상호작용을 시간 순서에 따라 표현하는 다이어그램은?',
    options: [
      { id: 0, text: '클래스 다이어그램(Class Diagram)' },
      { id: 1, text: '시퀀스 다이어그램(Sequence Diagram)' },
      { id: 2, text: '유스케이스 다이어그램(Use Case Diagram)' },
      { id: 3, text: '컴포넌트 다이어그램(Component Diagram)' }
    ],
    correctAnswer: 1,
    explanation: '시퀀스 다이어그램은 객체들 간의 상호작용을 시간 순서에 따라 표현하는 UML 다이어그램입니다.',
    difficulty: 'medium' as const,
    tags: ['UML', '설계']
  },
  {
    id: '3',
    subject: '데이터베이스구축',
    year: 2024,
    session: '1회',
    questionNumber: 15,
    questionText: '관계형 데이터베이스에서 정규화(Normalization)의 목적으로 가장 적절하지 않은 것은?',
    options: [
      { id: 0, text: '데이터의 중복을 최소화한다.' },
      { id: 1, text: '데이터의 일관성을 유지한다.' },
      { id: 2, text: '데이터 검색 속도를 향상시킨다.' },
      { id: 3, text: '데이터 수정 시 이상현상을 방지한다.' }
    ],
    correctAnswer: 2,
    explanation: '정규화의 목적은 데이터 중복 최소화, 일관성 유지, 이상현상 방지입니다. 검색 속도 향상은 정규화의 목적이 아니며, 오히려 과도한 정규화는 조인 연산 증가로 성능 저하를 일으킬 수 있습니다.',
    difficulty: 'hard' as const,
    tags: ['데이터베이스', '정규화']
  }
];

interface QuizComponentProps {
  questions?: typeof sampleQuestions;
  onComplete?: (results: {
    totalQuestions: number;
    correctAnswers: number;
    timeSpent: number;
    answers: Array<{
      questionId: string;
      selectedAnswer: number;
      isCorrect: boolean;
      timeSpent: number;
    }>;
  }) => void;
}

export default function QuizComponent({ questions = sampleQuestions, onComplete }: QuizComponentProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Array<{
    questionId: string;
    selectedAnswer: number;
    isCorrect: boolean;
    timeSpent: number;
  }>>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [startTime] = useState<number>(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  useEffect(() => {
    setQuestionStartTime(Date.now());
  }, [currentQuestionIndex]);

  const handleAnswerSelect = (answerIndex: number) => {
    if (showExplanation) return; // 이미 답변한 경우
    
    setSelectedAnswer(answerIndex);
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    const isCorrect = answerIndex === currentQuestion.correctAnswer;
    
    const newAnswer = {
      questionId: currentQuestion.id,
      selectedAnswer: answerIndex,
      isCorrect,
      timeSpent
    };

    setAnswers(prev => [...prev, newAnswer]);
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      // 퀴즈 완료
      const totalTime = Math.round((Date.now() - startTime) / 1000);
      const correctCount = answers.filter(a => a.isCorrect).length + 
                          (selectedAnswer === currentQuestion.correctAnswer ? 1 : 0);
      
      onComplete?.({
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        timeSpent: totalTime,
        answers: [...answers, {
          questionId: currentQuestion.id,
          selectedAnswer: selectedAnswer!,
          isCorrect: selectedAnswer === currentQuestion.correctAnswer,
          timeSpent: Math.round((Date.now() - questionStartTime) / 1000)
        }]
      });
    } else {
      // 다음 문제로
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-lg hover-lift"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      key={currentQuestion.id}
    >
      {/* 헤더 */}
      <motion.div 
        className="mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Clock size={20} className="text-primary-600" />
            <span className="text-sm text-gray-600">
              경과 시간: {formatTime(Math.round((Date.now() - startTime) / 1000))}
            </span>
          </div>
          <div className="text-sm text-gray-600">
            {currentQuestionIndex + 1} / {questions.length}
          </div>
        </div>
        
        {/* 진행률 바 */}
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <motion.div 
            className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          ></motion.div>
        </div>
      </motion.div>

      {/* 문제 정보 */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
            {currentQuestion.subject}
          </span>
          <span>{currentQuestion.year}년 {currentQuestion.session}</span>
          <span>문제 {currentQuestion.questionNumber}</span>
          <span className={`px-2 py-1 rounded text-xs ${
            currentQuestion.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
            currentQuestion.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {currentQuestion.difficulty === 'easy' ? '쉬움' :
             currentQuestion.difficulty === 'medium' ? '보통' : '어려움'}
          </span>
        </div>
        
        <h2 className="text-lg font-semibold text-gray-900">
          {currentQuestion.questionText}
        </h2>
      </div>

      {/* 선택지 */}
      <div className="space-y-3 mb-6">
        {currentQuestion.options.map((option) => {
          const isSelected = selectedAnswer === option.id;
          const isCorrect = option.id === currentQuestion.correctAnswer;
          const isWrong = showExplanation && isSelected && !isCorrect;
          
          return (
            <button
              key={option.id}
              onClick={() => handleAnswerSelect(option.id)}
              disabled={showExplanation}
              className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                !showExplanation 
                  ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50' 
                  : isCorrect 
                    ? 'border-green-500 bg-green-50' 
                    : isWrong 
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 bg-gray-50'
              } ${isSelected && !showExplanation ? 'border-blue-500 bg-blue-50' : ''}`}
            >
              <div className="flex items-center space-x-3">
                <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                  !showExplanation 
                    ? isSelected ? 'border-blue-500 bg-blue-500 text-white' : 'border-gray-300'
                    : isCorrect 
                      ? 'border-green-500 bg-green-500 text-white'
                      : isWrong 
                        ? 'border-red-500 bg-red-500 text-white'
                        : 'border-gray-300'
                }`}>
                  {showExplanation ? (
                    isCorrect ? <CheckCircle size={16} /> : 
                    isWrong ? <XCircle size={16} /> : 
                    String(option.id + 1)
                  ) : (
                    String(option.id + 1)
                  )}
                </span>
                <span className={`${
                  showExplanation && isCorrect ? 'font-semibold text-green-800' :
                  showExplanation && isWrong ? 'font-semibold text-red-800' :
                  'text-gray-900'
                }`}>
                  {option.text}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 해설 */}
      {showExplanation && (
        <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
          <h3 className="font-semibold text-blue-900 mb-2">💡 해설</h3>
          <p className="text-blue-800">{currentQuestion.explanation}</p>
          
          {/* 태그 */}
          <div className="flex flex-wrap gap-2 mt-3">
            {currentQuestion.tags.map((tag, index) => (
              <span 
                key={index}
                className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 네비게이션 버튼 */}
      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft size={20} />
          <span>이전</span>
        </button>

        <button
          onClick={handleNext}
          disabled={!showExplanation}
          className="flex items-center space-x-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover-glow"
        >
          <span>{isLastQuestion ? '완료' : '다음'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </motion.div>
  );
}