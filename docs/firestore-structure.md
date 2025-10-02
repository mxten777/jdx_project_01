# Firestore Database 구조

## 컬렉션 구조

### 1. users (사용자 정보)
```
users/{userId} {
  uid: string
  email: string
  displayName: string
  photoURL: string
  tenantId: string
  role: "user" | "admin"
  createdAt: timestamp
  updatedAt: timestamp
  lastLoginAt: timestamp
  subscription: {
    planId: string
    status: string
    startDate: timestamp
    endDate: timestamp
  }
}
```

### 2. subjects (과목 정보)
```
subjects/{subjectId} {
  id: string
  name: string (예: "소프트웨어 설계")
  description: string
  order: number
  active: boolean
}
```

### 3. questions (문제 정보)
```
questions/{questionId} {
  id: string
  subjectId: string
  title: string
  content: string
  choices: string[]
  correctAnswer: number
  explanation: string
  difficulty: "easy" | "medium" | "hard"
  year: number (기출년도)
  session: string (회차)
  tags: string[]
  createdAt: timestamp
}
```

### 4. quiz_results (퀴즈 결과)
```
quiz_results/{resultId} {
  userId: string
  questionIds: string[]
  answers: number[]
  correctAnswers: number[]
  score: number
  totalQuestions: number
  timeSpent: number
  completedAt: timestamp
  subjectId: string
}
```

### 5. learning_progress (학습 진도)
```
learning_progress/{userId} {
  userId: string
  subjectProgress: {
    [subjectId]: {
      totalQuestions: number
      solvedQuestions: number
      correctRate: number
      lastStudiedAt: timestamp
    }
  }
  totalQuestionsAnswered: number
  totalCorrectAnswers: number
  overallAccuracy: number
  studyStreak: number
  updatedAt: timestamp
}
```

### 6. subscriptions (구독 정보)
```
subscriptions/{subscriptionId} {
  userId: string
  planId: string
  status: "active" | "cancelled" | "expired"
  startDate: timestamp
  endDate: timestamp
  autoRenew: boolean
  paymentMethod: string
  stripeCustomerId: string
  stripeSubscriptionId: string
  usage: {
    questionsAnswered: number
    mockExamsTaken: number
    aiRecommendations: number
    resetDate: timestamp
  }
}
```