import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';
import type { AuthUser } from '../types/auth';

// === 사용자 관리 ===
export class UserService {
  
  // 사용자 정보를 Firestore에 저장
  static async createOrUpdateUser(user: AuthUser, additionalData?: any) {
    if (!user.uid) throw new Error('User ID is required');
    
    const userRef = doc(db, 'users', user.uid);
    const userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      tenantId: 'default',
      role: 'user',
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      ...additionalData
    };

    // 기존 문서가 있는지 확인
    const existingDoc = await getDoc(userRef);
    
    if (!existingDoc.exists()) {
      // 새 사용자인 경우 createdAt 추가
      userData.createdAt = serverTimestamp();
      userData.subscription = {
        planId: 'free',
        status: 'active',
        startDate: serverTimestamp(),
        endDate: null
      };
    }

    await setDoc(userRef, userData, { merge: true });
    return userData;
  }

  // 사용자 정보 조회
  static async getUser(userId: string) {
    const userDoc = await getDoc(doc(db, 'users', userId));
    return userDoc.exists() ? userDoc.data() : null;
  }

  // 사용자 정보 업데이트
  static async updateUser(userId: string, data: any) {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
  }
}

// === 과목 관리 ===
export class SubjectService {
  
  // 모든 과목 조회
  static async getAllSubjects() {
    const subjectsQuery = query(
      collection(db, 'subjects'),
      where('active', '==', true),
      orderBy('order')
    );
    
    const snapshot = await getDocs(subjectsQuery);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  // 기본 과목 데이터 생성
  static async initializeDefaultSubjects() {
    const subjects = [
      {
        id: 'software_design',
        name: '소프트웨어 설계',
        description: '요구사항 확인, 화면 설계, 애플리케이션 설계',
        order: 1,
        active: true
      },
      {
        id: 'software_development',
        name: '소프트웨어 개발',
        description: '데이터 입출력, 통합 구현, 제품 소프트웨어 패키징',
        order: 2,
        active: true
      },
      {
        id: 'database_build',
        name: '데이터베이스 구축',
        description: 'SQL 활용, 데이터베이스 구축, 프로그래밍 언어 활용',
        order: 3,
        active: true
      },
      {
        id: 'programming_language',
        name: '프로그래밍 언어 활용',
        description: '서버 프로그램 구현, 프로그래밍 언어 활용',
        order: 4,
        active: true
      },
      {
        id: 'information_system',
        name: '정보시스템 구축관리',
        description: '소프트웨어 개발 방법론, IT프로젝트 정보시스템 구축관리',
        order: 5,
        active: true
      }
    ];

    const promises = subjects.map(subject => 
      setDoc(doc(db, 'subjects', subject.id), {
        ...subject,
        createdAt: serverTimestamp()
      })
    );

    await Promise.all(promises);
    console.log('기본 과목 데이터 생성 완료');
  }
}

// === 문제 관리 ===
export class QuestionService {
  
  // 과목별 문제 조회
  static async getQuestionsBySubject(subjectId: string, limitCount = 10) {
    const questionsQuery = query(
      collection(db, 'questions'),
      where('subjectId', '==', subjectId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(questionsQuery);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  // 랜덤 문제 조회
  static async getRandomQuestions(count = 10) {
    // 실제로는 더 복잡한 랜덤 로직 필요
    const questionsQuery = query(
      collection(db, 'questions'),
      limit(count * 2) // 더 많이 가져온 후 클라이언트에서 랜덤 선택
    );
    
    const snapshot = await getDocs(questionsQuery);
    const questions = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // 랜덤하게 섞기
    const shuffled = questions.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  // 샘플 문제 데이터 생성
  static async createSampleQuestions() {
    const sampleQuestions = [
      {
        subjectId: 'software_design',
        title: '소프트웨어 개발 방법론',
        content: '애자일(Agile) 방법론의 특징으로 옳지 않은 것은?',
        choices: [
          '고객과의 지속적인 소통을 중시한다',
          '문서보다는 동작하는 소프트웨어를 중시한다',
          '계획을 고정하고 변경을 최소화한다',
          '개인과 상호작용을 중시한다'
        ],
        correctAnswer: 2,
        explanation: '애자일 방법론은 변화에 대응하는 것을 계획을 따르는 것보다 중시합니다.',
        difficulty: 'medium',
        year: 2023,
        session: '1회',
        tags: ['애자일', '개발방법론']
      },
      {
        subjectId: 'database_build',
        title: 'SQL 기본 문법',
        content: 'SELECT 문에서 중복된 행을 제거하는 키워드는?',
        choices: [
          'UNIQUE',
          'DISTINCT',
          'DIFFERENT',
          'REMOVE'
        ],
        correctAnswer: 1,
        explanation: 'DISTINCT 키워드는 SELECT 문에서 중복된 행을 제거하는 데 사용됩니다.',
        difficulty: 'easy',
        year: 2023,
        session: '2회',
        tags: ['SQL', '기본문법']
      }
    ];

    const promises = sampleQuestions.map((question, index) => 
      setDoc(doc(db, 'questions', `sample_${index + 1}`), {
        ...question,
        createdAt: serverTimestamp()
      })
    );

    await Promise.all(promises);
    console.log('샘플 문제 데이터 생성 완료');
  }
}

// === 퀴즈 결과 관리 ===
export class QuizResultService {
  
  // 퀴즈 결과 저장
  static async saveQuizResult(result: {
    userId: string;
    questionIds: string[];
    answers: number[];
    correctAnswers: number[];
    score: number;
    totalQuestions: number;
    timeSpent: number;
    subjectId?: string;
  }) {
    const resultRef = doc(collection(db, 'quiz_results'));
    
    await setDoc(resultRef, {
      ...result,
      completedAt: serverTimestamp()
    });

    // 학습 진도 업데이트
    await this.updateLearningProgress(result.userId, result);
    
    return resultRef.id;
  }

  // 사용자별 퀴즈 결과 조회
  static async getUserQuizResults(userId: string, limitCount = 10) {
    const resultsQuery = query(
      collection(db, 'quiz_results'),
      where('userId', '==', userId),
      orderBy('completedAt', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(resultsQuery);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  // 학습 진도 업데이트
  private static async updateLearningProgress(userId: string, result: any) {
    const progressRef = doc(db, 'learning_progress', userId);
    const progressDoc = await getDoc(progressRef);
    
    const currentProgress = progressDoc.exists() ? progressDoc.data() : {
      userId,
      subjectProgress: {},
      totalQuestionsAnswered: 0,
      totalCorrectAnswers: 0,
      overallAccuracy: 0,
      studyStreak: 0
    };

    // 전체 통계 업데이트
    currentProgress.totalQuestionsAnswered += result.totalQuestions;
    currentProgress.totalCorrectAnswers += result.score;
    currentProgress.overallAccuracy = 
      (currentProgress.totalCorrectAnswers / currentProgress.totalQuestionsAnswered) * 100;

    // 과목별 진도 업데이트
    if (result.subjectId) {
      if (!currentProgress.subjectProgress[result.subjectId]) {
        currentProgress.subjectProgress[result.subjectId] = {
          totalQuestions: 0,
          solvedQuestions: 0,
          correctRate: 0,
          lastStudiedAt: null
        };
      }

      const subjectProgress = currentProgress.subjectProgress[result.subjectId];
      subjectProgress.solvedQuestions += result.totalQuestions;
      subjectProgress.totalQuestions += result.totalQuestions;
      subjectProgress.correctRate = 
        ((subjectProgress.correctRate * (subjectProgress.solvedQuestions - result.totalQuestions)) + result.score) 
        / subjectProgress.solvedQuestions;
      subjectProgress.lastStudiedAt = serverTimestamp();
    }

    currentProgress.updatedAt = serverTimestamp();
    
    await setDoc(progressRef, currentProgress, { merge: true });
  }
}

// === 학습 진도 관리 ===
export class LearningProgressService {
  
  // 사용자 학습 진도 조회
  static async getUserProgress(userId: string) {
    const progressDoc = await getDoc(doc(db, 'learning_progress', userId));
    return progressDoc.exists() ? progressDoc.data() : null;
  }

  // 학습 통계 조회
  static async getUserStats(userId: string) {
    const progress = await this.getUserProgress(userId);
    const recentResults = await QuizResultService.getUserQuizResults(userId, 5);
    
    return {
      totalQuestionsAnswered: progress?.totalQuestionsAnswered || 0,
      overallAccuracy: progress?.overallAccuracy || 0,
      studyStreak: progress?.studyStreak || 0,
      subjectProgress: progress?.subjectProgress || {},
      recentResults: recentResults || []
    };
  }
}