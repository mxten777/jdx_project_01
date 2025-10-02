// 문제 및 퀴즈 관련 타입 정의
export interface Question {
  id: string;
  subject: string; // 과목 (소프트웨어설계, 소프트웨어개발, 데이터베이스구축, 프로그래밍언어활용, 정보시스템구축관리)
  year: number; // 출제년도
  session: string; // 회차 (1회, 2회, 3회)
  questionNumber: number; // 문제번호
  questionText: string; // 문제 내용
  options: QuestionOption[]; // 선택지
  correctAnswer: number; // 정답 (0-3)
  explanation: string; // 해설
  difficulty: 'easy' | 'medium' | 'hard'; // 난이도
  tags: string[]; // 태그 (알고리즘, 데이터베이스, 네트워크 등)
  createdAt: Date;
  updatedAt: Date;
}

export interface QuestionOption {
  id: number; // 0-3
  text: string;
}

// 사용자 답안 기록
export interface UserAnswer {
  id: string;
  userId: string;
  questionId: string;
  selectedAnswer: number;
  isCorrect: boolean;
  timeSpent: number; // 초 단위
  studySessionId: string;
  createdAt: Date;
}

// 학습 세션
export interface StudySession {
  id: string;
  userId: string;
  sessionType: 'practice' | 'mock_exam' | 'wrong_answer_review';
  subject?: string; // 특정 과목 학습시
  questionIds: string[];
  startedAt: Date;
  completedAt?: Date;
  totalQuestions: number;
  correctAnswers: number;
  totalTimeSpent: number;
}

// 오답노트
export interface WrongAnswerNote {
  id: string;
  userId: string;
  questionId: string;
  wrongAttempts: number; // 틀린 횟수
  lastWrongAt: Date;
  isResolved: boolean; // 해결됨 (3회 연속 정답)
  notes?: string; // 사용자 메모
  createdAt: Date;
  updatedAt: Date;
}

// 학습 통계
export interface UserStats {
  userId: string;
  totalQuestionsSolved: number;
  correctAnswersCount: number;
  accuracyRate: number; // 정답률
  averageTimePerQuestion: number;
  studyStreak: number; // 연속 학습일
  lastStudyDate: Date;
  subjectStats: Record<string, {
    solved: number;
    correct: number;
    accuracy: number;
  }>;
  weakSubjects: string[]; // 약한 과목들
  strongSubjects: string[]; // 강한 과목들
}

// 구독 관련
export interface Subscription {
  id: string;
  userId: string;
  planType: 'basic' | 'premium';
  status: 'active' | 'canceled' | 'expired';
  startDate: Date;
  endDate: Date;
  paymentMethod: string;
  amount: number;
  features: string[]; // 사용 가능한 기능들
}