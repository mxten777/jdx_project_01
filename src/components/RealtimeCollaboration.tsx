import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRealtime } from '../contexts/RealtimeContext';
import { Users, MessageCircle, Settings, Crown, Mic, MicOff, Video, VideoOff } from 'lucide-react';

// 온라인 사용자 표시 컴포넌트
export const OnlineUsers: React.FC = () => {
  const { onlineUsers, isConnected } = useRealtime();

  if (!isConnected) {
    return (
      <div className="flex items-center space-x-2 text-gray-500">
        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
        <span className="text-sm">오프라인</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <Users size={16} className="text-gray-600" />
        <span className="text-sm text-gray-700">{onlineUsers.length}명 접속중</span>
      </div>
      
      <div className="flex -space-x-2">
        <AnimatePresence>
          {onlineUsers.slice(0, 5).map((user, index) => (
            <motion.div
              key={user.userId}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              <div
                className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 
                           flex items-center justify-center text-white text-xs font-semibold
                           border-2 border-white shadow-md"
                title={user.userName}
              >
                {user.userName.charAt(0).toUpperCase()}
              </div>
              <div
                className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white
                  ${user.status === 'online' ? 'bg-green-500' : 
                    user.status === 'away' ? 'bg-yellow-500' : 'bg-red-500'}`}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        
        {onlineUsers.length > 5 && (
          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-semibold border-2 border-white">
            +{onlineUsers.length - 5}
          </div>
        )}
      </div>
    </div>
  );
};

// 실시간 채팅 컴포넌트
export const RealtimeChat: React.FC = () => {
  const { messages, sendChatMessage, currentRoom } = useRealtime();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && currentRoom) {
      sendChatMessage(message.trim(), currentRoom);
      setMessage('');
    }
  };

  return (
    <>
      {/* 채팅 토글 버튼 */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full 
                   shadow-lg hover:bg-blue-700 flex items-center justify-center z-50"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <MessageCircle size={24} />
        {messages.length > 0 && (
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs 
                         rounded-full flex items-center justify-center">
            {messages.length > 99 ? '99+' : messages.length}
          </div>
        )}
      </motion.button>

      {/* 채팅 패널 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-24 right-6 w-80 h-96 bg-white rounded-lg shadow-2xl 
                       border border-gray-200 flex flex-col z-40"
          >
            {/* 헤더 */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">실시간 채팅</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            {/* 메시지 목록 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <AnimatePresence>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col space-y-1"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-blue-600">
                        {msg.userName}
                      </span>
                      <span className="text-xs text-gray-500">
                        {msg.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="bg-gray-100 rounded-lg p-2 text-sm">
                      {msg.message}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* 메시지 입력 */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="메시지를 입력하세요..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={!message.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 
                           disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  전송
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// 스터디 세션 컴포넌트
export const StudySession: React.FC = () => {
  const { studySessions, createStudySession, joinStudySession, leaveStudySession } = useRealtime();
  const [isCreating, setIsCreating] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionSettings, setSessionSettings] = useState({
    allowChat: true,
    syncProgress: true,
    showCursors: false
  });

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sessionTitle.trim()) {
      try {
        await createStudySession(sessionTitle.trim(), sessionSettings);
        setSessionTitle('');
        setIsCreating(false);
      } catch (error) {
        console.error('Failed to create study session:', error);
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">스터디 세션</h3>
        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
        >
          세션 만들기
        </button>
      </div>

      {/* 세션 생성 폼 */}
      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-4 bg-gray-50 rounded-lg"
          >
            <form onSubmit={handleCreateSession} className="space-y-3">
              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="세션 제목을 입력하세요"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                autoFocus
              />
              
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={sessionSettings.allowChat}
                    onChange={(e) => setSessionSettings(prev => ({ ...prev, allowChat: e.target.checked }))}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">채팅 허용</span>
                </label>
                
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={sessionSettings.syncProgress}
                    onChange={(e) => setSessionSettings(prev => ({ ...prev, syncProgress: e.target.checked }))}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">진도 동기화</span>
                </label>
                
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={sessionSettings.showCursors}
                    onChange={(e) => setSessionSettings(prev => ({ ...prev, showCursors: e.target.checked }))}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">커서 표시</span>
                </label>
              </div>
              
              <div className="flex space-x-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                >
                  만들기
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 text-sm"
                >
                  취소
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 활성 세션 목록 */}
      <div className="space-y-3">
        <AnimatePresence>
          {studySessions.filter(s => s.isActive).map((session) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <Crown size={16} className="text-yellow-500" />
                    <h4 className="font-medium text-gray-800">{session.title}</h4>
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {session.participants.length}명 참여중 • {session.startTime.toLocaleTimeString()}
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => joinStudySession(session.id)}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                  >
                    참여
                  </button>
                  <button
                    onClick={() => leaveStudySession(session.id)}
                    className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                  >
                    나가기
                  </button>
                </div>
              </div>
              
              {/* 세션 설정 표시 */}
              <div className="flex items-center space-x-4 mt-2">
                {session.settings.allowChat && (
                  <div className="flex items-center space-x-1 text-xs text-green-600">
                    <MessageCircle size={12} />
                    <span>채팅</span>
                  </div>
                )}
                {session.settings.syncProgress && (
                  <div className="flex items-center space-x-1 text-xs text-blue-600">
                    <Settings size={12} />
                    <span>동기화</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {studySessions.filter(s => s.isActive).length === 0 && (
          <div className="text-center text-gray-500 py-8">
            활성 스터디 세션이 없습니다
          </div>
        )}
      </div>
    </div>
  );
};

// 화상통화 컨트롤 (시뮬레이션)
export const VideoCallControls: React.FC = () => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isInCall, setIsInCall] = useState(false);

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <AnimatePresence>
        {isInCall && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="flex items-center space-x-3 bg-gray-900 rounded-full px-6 py-3"
          >
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-3 rounded-full ${isMuted ? 'bg-red-600' : 'bg-gray-700'} text-white`}
            >
              {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
            
            <button
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`p-3 rounded-full ${isVideoOff ? 'bg-red-600' : 'bg-gray-700'} text-white`}
            >
              {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
            </button>
            
            <button
              onClick={() => setIsInCall(false)}
              className="p-3 rounded-full bg-red-600 text-white"
            >
              통화 종료
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {!isInCall && (
        <button
          onClick={() => setIsInCall(true)}
          className="bg-green-600 text-white px-6 py-3 rounded-full hover:bg-green-700 shadow-lg"
        >
          화상통화 시작
        </button>
      )}
    </div>
  );
};