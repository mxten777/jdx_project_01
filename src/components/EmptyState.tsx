import { motion } from 'framer-motion';
import { BookOpen, Target, Trophy, Zap } from 'lucide-react';

interface EmptyStateProps {
  type: 'quiz' | 'progress' | 'achievements' | 'results';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ type, title, description, actionLabel, onAction }: EmptyStateProps) {
  const getIllustration = () => {
    switch (type) {
      case 'quiz':
        return (
          <motion.div
            className="relative w-32 h-32 mx-auto mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center">
              <BookOpen className="w-16 h-16 text-primary-600" />
            </div>
            <motion.div
              className="absolute -top-2 -right-2 w-8 h-8 bg-warning-400 rounded-full flex items-center justify-center"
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
              <Zap className="w-4 h-4 text-white" />
            </motion.div>
          </motion.div>
        );
      case 'progress':
        return (
          <motion.div
            className="relative w-32 h-32 mx-auto mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-success-100 to-success-200 rounded-full flex items-center justify-center">
              <Target className="w-16 h-16 text-success-600" />
            </div>
            <motion.div
              className="absolute inset-0 border-4 border-success-300 rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        );
      case 'achievements':
        return (
          <motion.div
            className="relative w-32 h-32 mx-auto mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-warning-100 to-warning-200 rounded-full flex items-center justify-center">
              <Trophy className="w-16 h-16 text-warning-600" />
            </div>
            <motion.div
              className="absolute -top-1 left-1/2 transform -translate-x-1/2"
              animate={{ 
                y: [-5, 5, -5],
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
                ease: "easeInOut" 
              }}
            >
              <div className="w-2 h-2 bg-warning-400 rounded-full" />
            </motion.div>
            <motion.div
              className="absolute -bottom-1 left-1/4"
              animate={{ 
                y: [5, -5, 5],
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5
              }}
            >
              <div className="w-1.5 h-1.5 bg-warning-300 rounded-full" />
            </motion.div>
            <motion.div
              className="absolute top-1/4 -right-1"
              animate={{ 
                x: [3, -3, 3],
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1
              }}
            >
              <div className="w-1 h-1 bg-warning-500 rounded-full" />
            </motion.div>
          </motion.div>
        );
      case 'results':
        return (
          <motion.div
            className="relative w-32 h-32 mx-auto mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-info-100 to-info-200 rounded-full flex items-center justify-center">
              <div className="text-4xl">📊</div>
            </div>
            <motion.div
              className="absolute inset-0"
              animate={{ 
                boxShadow: [
                  "0 0 0 0 rgba(14, 165, 233, 0.4)",
                  "0 0 0 20px rgba(14, 165, 233, 0)",
                ]
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
              }}
            />
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      className="text-center py-12 px-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {getIllustration()}
      
      <motion.h3
        className="text-xl font-semibold text-gray-900 mb-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {title}
      </motion.h3>
      
      <motion.p
        className="text-gray-600 mb-6 max-w-md mx-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {description}
      </motion.p>
      
      {actionLabel && onAction && (
        <motion.button
          onClick={onAction}
          className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all duration-200 hover-glow"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {actionLabel}
        </motion.button>
      )}
    </motion.div>
  );
}