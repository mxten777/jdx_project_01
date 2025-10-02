import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  addDoc,
  Timestamp,
  QueryConstraint
} from 'firebase/firestore';
import type { DocumentData } from 'firebase/firestore';
import { db } from './firebase';

// Multi-tenant Firestore 유틸리티
export class FirestoreService {
  private tenantId: string;

  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }

  // 테넌트별 컬렉션 참조 생성
  private getCollection(collectionName: string) {
    return collection(db, 'tenants', this.tenantId, collectionName);
  }

  // 문서 생성
  async create(collectionName: string, data: DocumentData, documentId?: string) {
    const collectionRef = this.getCollection(collectionName);
    
    const docData = {
      ...data,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      tenantId: this.tenantId
    };

    if (documentId) {
      const docRef = doc(collectionRef, documentId);
      await setDoc(docRef, docData);
      return docRef.id;
    } else {
      const docRef = await addDoc(collectionRef, docData);
      return docRef.id;
    }
  }

  // 문서 조회
  async get(collectionName: string, documentId: string) {
    const docRef = doc(this.getCollection(collectionName), documentId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      return null;
    }
  }

  // 문서 업데이트
  async update(collectionName: string, documentId: string, data: Partial<DocumentData>) {
    const docRef = doc(this.getCollection(collectionName), documentId);
    
    const updateData = {
      ...data,
      updatedAt: Timestamp.now()
    };

    await updateDoc(docRef, updateData);
  }

  // 문서 삭제
  async delete(collectionName: string, documentId: string) {
    const docRef = doc(this.getCollection(collectionName), documentId);
    await deleteDoc(docRef);
  }

  // 쿼리 실행
  async query(
    collectionName: string, 
    constraints: QueryConstraint[] = []
  ) {
    const collectionRef = this.getCollection(collectionName);
    const q = query(collectionRef, ...constraints);
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  // 필터링된 조회
  async findWhere(
    collectionName: string, 
    field: string, 
    operator: any, 
    value: any,
    orderByField?: string,
    limitCount?: number
  ) {
    const constraints: QueryConstraint[] = [where(field, operator, value)];
    
    if (orderByField) {
      constraints.push(orderBy(orderByField));
    }
    
    if (limitCount) {
      constraints.push(limit(limitCount));
    }

    return this.query(collectionName, constraints);
  }

  // 사용자별 데이터 조회
  async findByUser(collectionName: string, userId: string) {
    return this.findWhere(collectionName, 'userId', '==', userId);
  }

  // 페이지네이션 지원 조회
  async paginate(
    collectionName: string,
    pageSize: number,
    orderByField = 'createdAt',
    lastDoc?: any
  ) {
    const constraints: QueryConstraint[] = [
      orderBy(orderByField),
      limit(pageSize)
    ];

    if (lastDoc) {
      constraints.push(where(orderByField, '>', lastDoc[orderByField]));
    }

    const results = await this.query(collectionName, constraints);
    
    return {
      data: results,
      lastDoc: results.length > 0 ? results[results.length - 1] : null,
      hasMore: results.length === pageSize
    };
  }
}

// 특정 도메인별 서비스들
export class UserService extends FirestoreService {
  constructor(tenantId: string) {
    super(tenantId);
  }

  async createUser(userData: {
    email: string;
    displayName: string;
    role?: string;
    metadata?: Record<string, any>;
  }) {
    return this.create('users', userData);
  }

  async getUserByEmail(email: string) {
    const users = await this.findWhere('users', 'email', '==', email);
    return users.length > 0 ? users[0] : null;
  }

  async updateUserRole(userId: string, role: string) {
    return this.update('users', userId, { role });
  }
}

export class BookingService extends FirestoreService {
  constructor(tenantId: string) {
    super(tenantId);
  }

  async createBooking(bookingData: {
    userId: string;
    serviceId: string;
    startTime: Date;
    endTime: Date;
    status?: string;
    metadata?: Record<string, any>;
  }) {
    const data = {
      ...bookingData,
      startTime: Timestamp.fromDate(bookingData.startTime),
      endTime: Timestamp.fromDate(bookingData.endTime),
      status: bookingData.status || 'pending'
    };
    
    return this.create('bookings', data);
  }

  async getBookingsByDate(date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.query('bookings', [
      where('startTime', '>=', Timestamp.fromDate(startOfDay)),
      where('startTime', '<=', Timestamp.fromDate(endOfDay)),
      orderBy('startTime')
    ]);
  }

  async updateBookingStatus(bookingId: string, status: string) {
    return this.update('bookings', bookingId, { status });
  }
}

export class PaymentService extends FirestoreService {
  constructor(tenantId: string) {
    super(tenantId);
  }

  async createPaymentRecord(paymentData: {
    userId: string;
    bookingId?: string;
    amount: number;
    currency: string;
    provider: string;
    status: string;
    transactionId: string;
    metadata?: Record<string, any>;
  }) {
    return this.create('payments', paymentData);
  }

  async updatePaymentStatus(paymentId: string, status: string, metadata?: Record<string, any>) {
    const updateData: any = { status };
    if (metadata) {
      updateData.metadata = metadata;
    }
    return this.update('payments', paymentId, updateData);
  }

  async getPaymentsByUser(userId: string) {
    return this.findWhere('payments', 'userId', '==', userId, 'createdAt');
  }
}

// 전역 서비스 팩토리
export class ServiceFactory {
  private static instances: Map<string, {
    firestore: FirestoreService;
    user: UserService;
    booking: BookingService;
    payment: PaymentService;
  }> = new Map();

  static getServices(tenantId: string) {
    if (!this.instances.has(tenantId)) {
      this.instances.set(tenantId, {
        firestore: new FirestoreService(tenantId),
        user: new UserService(tenantId),
        booking: new BookingService(tenantId),
        payment: new PaymentService(tenantId)
      });
    }

    return this.instances.get(tenantId)!;
  }
}