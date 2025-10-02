import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAuth } from './AuthContext';

// 실시간 이벤트 타입 정의
export interface RealtimeEvent {
  id: string;
  type: 'user_join' | 'user_leave' | 'cursor_move' | 'quiz_answer' | 'chat_message' | 'study_session';
  userId: string;
  userName: string;
  timestamp: Date;
  data: any;
  roomId: string;
}

// 사용자 상태 정의
export interface OnlineUser {
  userId: string;
  userName: string;
  avatar?: string;
  status: 'online' | 'away' | 'busy';
  currentPage: string;
  lastSeen: Date;
  cursor?: { x: number; y: number };
}

// 스터디 세션 정의
export interface StudySession {
  id: string;
  title: string;
  hostId: string;
  participants: string[];
  startTime: Date;
  endTime?: Date;
  currentQuiz?: string;
  isActive: boolean;
  settings: {
    allowChat: boolean;
    syncProgress: boolean;
    showCursors: boolean;
  };
}

interface RealtimeContextType {
  isConnected: boolean;
  onlineUsers: OnlineUser[];
  currentRoom: string | null;
  studySessions: StudySession[];
  messages: ChatMessage[];
  
  // 연결 관리
  connect: (roomId: string) => void;
  disconnect: () => void;
  
  // 이벤트 전송
  sendEvent: (event: Partial<RealtimeEvent>) => void;
  sendChatMessage: (message: string, roomId: string) => void;
  
  // 스터디 세션
  createStudySession: (title: string, settings: StudySession['settings']) => Promise<string>;
  joinStudySession: (sessionId: string) => Promise<boolean>;
  leaveStudySession: (sessionId: string) => void;
  
  // 커서 추적
  updateCursor: (x: number, y: number) => void;
}

// 채팅 메시지 타입
export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  message: string;
  timestamp: Date;
  roomId: string;
  type: 'text' | 'system' | 'quiz_result';
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export const useRealtime = () => {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime must be used within RealtimeProvider');
  }
  return context;
};

// WebSocket 연결 상태 관리
class RealtimeManager {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000;
  private heartbeatInterval: number | null = null;
  private onMessage: (event: RealtimeEvent) => void;
  private onConnectionChange: (isConnected: boolean) => void;
  
  constructor(
    onMessage: (event: RealtimeEvent) => void,
    onConnectionChange: (isConnected: boolean) => void
  ) {
    this.onMessage = onMessage;
    this.onConnectionChange = onConnectionChange;
  }
  
  connect(roomId: string, userId: string, userName: string) {
    try {
      // 개발 환경에서는 Mock WebSocket 사용
      if (import.meta.env.DEV) {
        this.setupMockConnection(roomId, userId, userName);
        return;
      }
      
      // 실제 WebSocket 연결
      const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:3001'}/realtime`;
      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.onConnectionChange(true);
        this.reconnectAttempts = 0;
        
        // 룸 참여
        this.send({
          type: 'user_join',
          roomId,
          userId,
          userName,
          data: { page: window.location.pathname }
        });
        
        // 하트비트 시작
        this.startHeartbeat();
      };
      
      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.onMessage(data);
        } catch (error) {
          console.warn('Failed to parse WebSocket message:', error);
        }
      };
      
      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.onConnectionChange(false);
        this.stopHeartbeat();
        this.attemptReconnect(roomId, userId, userName);
      };
      
      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
      
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
      this.setupMockConnection(roomId, userId, userName);
    }
  }
  
  private setupMockConnection(roomId: string, userId: string, userName: string) {
    console.log('Using mock WebSocket connection');
    this.onConnectionChange(true);
    
    // Mock 사용자 참여 이벤트
    setTimeout(() => {
      this.onMessage({
        id: Date.now().toString(),
        type: 'user_join',
        userId,
        userName,
        timestamp: new Date(),
        data: { page: window.location.pathname },
        roomId
      });
    }, 500);
    
    // Mock 다른 사용자들
    const mockUsers = [
      { id: 'user1', name: '김학습' },
      { id: 'user2', name: '이공부' },
      { id: 'user3', name: '박시험' }
    ];
    
    mockUsers.forEach((user, index) => {
      setTimeout(() => {
        this.onMessage({
          id: `${Date.now()}-${index}`,
          type: 'user_join',
          userId: user.id,
          userName: user.name,
          timestamp: new Date(),
          data: { page: '/dashboard' },
          roomId
        });
      }, 1000 + index * 500);
    });
  }
  
  send(data: Partial<RealtimeEvent>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        ...data,
        id: Date.now().toString(),
        timestamp: new Date()
      }));
    } else {
      console.warn('WebSocket not connected, message not sent:', data);
    }
  }
  
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.stopHeartbeat();
    this.onConnectionChange(false);
  }
  
  private startHeartbeat() {
    this.heartbeatInterval = window.setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000); // 30초마다 핑
  }
  
  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      window.clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }
  
  private attemptReconnect(roomId: string, userId: string, userName: string) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        console.log(`Reconnection attempt ${this.reconnectAttempts}`);
        this.connect(roomId, userId, userName);
      }, this.reconnectInterval * this.reconnectAttempts);
    }
  }
}

// RealtimeProvider 컴포넌트
interface RealtimeProviderProps {
  children: React.ReactNode;
}

export const RealtimeProvider: React.FC<RealtimeProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  const realtimeManager = useRef<RealtimeManager | null>(null);
  
  // 메시지 처리
  const handleMessage = (event: RealtimeEvent) => {
    switch (event.type) {
      case 'user_join':
        setOnlineUsers(prev => {
          const existing = prev.find(u => u.userId === event.userId);
          if (existing) return prev;
          
          return [...prev, {
            userId: event.userId,
            userName: event.userName,
            status: 'online',
            currentPage: event.data.page,
            lastSeen: new Date()
          }];
        });
        break;
        
      case 'user_leave':
        setOnlineUsers(prev => prev.filter(u => u.userId !== event.userId));
        break;
        
      case 'cursor_move':
        setOnlineUsers(prev => prev.map(u => 
          u.userId === event.userId 
            ? { ...u, cursor: event.data.cursor }
            : u
        ));
        break;
        
      case 'chat_message':
        setMessages(prev => [...prev, {
          id: event.id,
          userId: event.userId,
          userName: event.userName,
          message: event.data.message,
          timestamp: event.timestamp,
          roomId: event.roomId,
          type: 'text'
        }]);
        break;
    }
  };
  
  // 연결 관리
  const connect = (roomId: string) => {
    if (!user) return;
    
    if (!realtimeManager.current) {
      realtimeManager.current = new RealtimeManager(
        handleMessage,
        setIsConnected
      );
    }
    
    setCurrentRoom(roomId);
    realtimeManager.current.connect(roomId, user.uid, user.displayName || user.email || 'Anonymous');
  };
  
  const disconnect = () => {
    if (realtimeManager.current) {
      realtimeManager.current.disconnect();
    }
    setCurrentRoom(null);
    setOnlineUsers([]);
    setMessages([]);
  };
  
  // 이벤트 전송
  const sendEvent = (event: Partial<RealtimeEvent>) => {
    if (!realtimeManager.current || !user || !currentRoom) return;
    
    realtimeManager.current.send({
      ...event,
      userId: user.uid,
      userName: user.displayName || user.email || 'Anonymous',
      roomId: currentRoom
    });
  };
  
  const sendChatMessage = (message: string, roomId: string) => {
    sendEvent({
      type: 'chat_message',
      data: { message },
      roomId
    });
  };
  
  // 스터디 세션 관리
  const createStudySession = async (title: string, settings: StudySession['settings']): Promise<string> => {
    if (!user) throw new Error('User not authenticated');
    
    const sessionId = `session_${Date.now()}`;
    const session: StudySession = {
      id: sessionId,
      title,
      hostId: user.uid,
      participants: [user.uid],
      startTime: new Date(),
      isActive: true,
      settings
    };
    
    setStudySessions(prev => [...prev, session]);
    
    sendEvent({
      type: 'study_session',
      data: { action: 'create', session }
    });
    
    return sessionId;
  };
  
  const joinStudySession = async (sessionId: string): Promise<boolean> => {
    if (!user) return false;
    
    setStudySessions(prev => prev.map(session => 
      session.id === sessionId && !session.participants.includes(user.uid)
        ? { ...session, participants: [...session.participants, user.uid] }
        : session
    ));
    
    sendEvent({
      type: 'study_session',
      data: { action: 'join', sessionId }
    });
    
    return true;
  };
  
  const leaveStudySession = (sessionId: string) => {
    if (!user) return;
    
    setStudySessions(prev => prev.map(session => 
      session.id === sessionId
        ? { ...session, participants: session.participants.filter(id => id !== user.uid) }
        : session
    ));
    
    sendEvent({
      type: 'study_session',
      data: { action: 'leave', sessionId }
    });
  };
  
  // 커서 추적
  const updateCursor = (x: number, y: number) => {
    sendEvent({
      type: 'cursor_move',
      data: { cursor: { x, y } }
    });
  };
  
  // 페이지 변경 시 자동 연결
  useEffect(() => {
    if (user && !currentRoom) {
      const roomId = `room_${window.location.pathname.replace(/\//g, '_')}`;
      connect(roomId);
    }
    
    return () => {
      if (currentRoom) {
        disconnect();
      }
    };
  }, [user]);
  
  // 클린업
  useEffect(() => {
    return () => {
      if (realtimeManager.current) {
        realtimeManager.current.disconnect();
      }
    };
  }, []);
  
  const value = {
    isConnected,
    onlineUsers,
    currentRoom,
    studySessions,
    messages,
    connect,
    disconnect,
    sendEvent,
    sendChatMessage,
    createStudySession,
    joinStudySession,
    leaveStudySession,
    updateCursor
  };
  
  return (
    <RealtimeContext.Provider value={value}>
      {children}
    </RealtimeContext.Provider>
  );
};