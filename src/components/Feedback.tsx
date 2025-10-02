import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

interface FeedbackProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  isVisible: boolean;
  onClose?: () => void;
  autoClose?: boolean;
  duration?: number;
}

export default function Feedback({ 
  type, 
  title, 
  message, 
  isVisible, 
  onClose, 
  autoClose = true, 
  duration = 4000 
}: FeedbackProps) {
  
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-success-600" />;
      case 'error':
        return <XCircle className="w-6 h-6 text-error-600" />;
      case 'warning':
        return <AlertCircle className="w-6 h-6 text-warning-600" />;
      case 'info':
        return <Info className="w-6 h-6 text-info-600" />;
    }
  };

  const getColors = () => {
    switch (type) {
      case 'success':
        return 'border-success-200 bg-success-50';
      case 'error':
        return 'border-error-200 bg-error-50';
      case 'warning':
        return 'border-warning-200 bg-warning-50';
      case 'info':
        return 'border-info-200 bg-info-50';
    }
  };

  // 자동 닫기
  React.useEffect(() => {
    if (autoClose && isVisible) {
      const timer = setTimeout(() => {
        onClose?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, isVisible, duration, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed top-4 right-4 z-50 max-w-md"
          initial={{ opacity: 0, x: 100, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className={`p-4 rounded-xl border-2 shadow-lg ${getColors()}`}>
            <div className="flex items-start space-x-3">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
              >
                {getIcon()}
              </motion.div>
              
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{title}</h4>
                <p className="text-sm text-gray-700 mt-1">{message}</p>
              </div>
              
              {onClose && (
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            
            {/* 진행률 바 (자동 닫기용) */}
            {autoClose && (
              <motion.div
                className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <motion.div
                  className={`h-full ${
                    type === 'success' ? 'bg-success-500' :
                    type === 'error' ? 'bg-error-500' :
                    type === 'warning' ? 'bg-warning-500' : 'bg-info-500'
                  }`}
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: duration / 1000, ease: "linear" }}
                />
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// 인라인 피드백 컴포넌트 (폼 필드용)
export function InlineFeedback({ 
  type, 
  message, 
  isVisible 
}: { 
  type: 'success' | 'error' | 'warning'; 
  message: string; 
  isVisible: boolean; 
}) {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-success-600" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-error-600" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-warning-600" />;
    }
  };

  const getTextColor = () => {
    switch (type) {
      case 'success':
        return 'text-success-700';
      case 'error':
        return 'text-error-700';
      case 'warning':
        return 'text-warning-700';
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={`flex items-center space-x-2 mt-2 text-sm ${getTextColor()}`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {getIcon()}
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// 성취 팝업 컴포넌트
export function AchievementPopup({ 
  isVisible, 
  title, 
  description, 
  icon, 
  onClose 
}: {
  isVisible: boolean;
  title: string;
  description: string;
  icon: string;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* 배경 오버레이 */}
          <motion.div
            className="fixed inset-0 bg-black/50 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* 성취 팝업 */}
          <motion.div
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <div className="bg-white rounded-2xl p-8 text-center shadow-2xl max-w-sm">
              {/* 배지 아이콘 */}
              <motion.div
                className="text-6xl mb-4"
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              >
                {icon}
              </motion.div>
              
              {/* 축하 이펙트 */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {Array.from({ length: 20 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                    }}
                    animate={{
                      y: [0, -100],
                      opacity: [1, 0],
                      scale: [1, 0]
                    }}
                    transition={{
                      duration: 2,
                      delay: Math.random() * 0.5,
                      repeat: Infinity
                    }}
                  />
                ))}
              </motion.div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-2">🎉 축하합니다!</h3>
              <h4 className="text-lg font-semibold text-primary-600 mb-2">{title}</h4>
              <p className="text-gray-600 mb-6">{description}</p>
              
              <button
                onClick={onClose}
                className="px-6 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors"
              >
                확인
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}