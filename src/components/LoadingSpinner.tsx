import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  type?: 'primary' | 'secondary' | 'white';
  text?: string;
  fullScreen?: boolean;
}

export default function LoadingSpinner({ 
  size = 'md', 
  type = 'primary', 
  text, 
  fullScreen = false 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const colorClasses = {
    primary: 'border-primary-200 border-t-primary-600',
    secondary: 'border-gray-200 border-t-gray-600',
    white: 'border-white/20 border-t-white'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const spinner = (
    <motion.div
      className={`${sizeClasses[size]} ${colorClasses[type]} border-4 rounded-full`}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    />
  );

  const content = (
    <div className="flex flex-col items-center space-y-4">
      {/* 메인 스피너 */}
      <div className="relative">
        {spinner}
        
        {/* 중앙 점 */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <div className={`w-1.5 h-1.5 rounded-full ${
            type === 'primary' ? 'bg-primary-600' :
            type === 'secondary' ? 'bg-gray-600' : 'bg-white'
          }`} />
        </motion.div>
      </div>

      {/* 로딩 텍스트 */}
      {text && (
        <motion.p
          className={`${textSizeClasses[size]} font-medium ${
            type === 'white' ? 'text-white' : 'text-gray-600'
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {text}
        </motion.p>
      )}

      {/* 로딩 도트 애니메이션 */}
      {text && (
        <div className="flex space-x-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className={`w-2 h-2 rounded-full ${
                type === 'primary' ? 'bg-primary-400' :
                type === 'secondary' ? 'bg-gray-400' : 'bg-white/60'
              }`}
              animate={{
                y: [-4, 4, -4],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <motion.div
        className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {content}
      </motion.div>
    );
  }

  return content;
}

// 스켈레톤 로딩 컴포넌트
export function SkeletonLoader({ className = "", animate = true }: { className?: string; animate?: boolean }) {
  return (
    <div className={`bg-gray-200 rounded ${animate ? 'animate-pulse' : ''} ${className}`}>
      {animate && (
        <motion.div
          className="h-full bg-gradient-to-r from-transparent via-white/60 to-transparent"
          animate={{ x: [-100, 100] }}
          transition={{ 
            duration: 1.5, 
            repeat: Infinity,
            ease: "linear"
          }}
        />
      )}
    </div>
  );
}

// 카드 스켈레톤
export function CardSkeleton() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <SkeletonLoader className="w-12 h-12 rounded-lg" />
        <SkeletonLoader className="w-16 h-8" />
      </div>
      <SkeletonLoader className="w-3/4 h-5 mb-2" />
      <SkeletonLoader className="w-1/2 h-4" />
    </div>
  );
}

// 차트 스켈레톤
export function ChartSkeleton() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <SkeletonLoader className="w-1/3 h-6 mb-6" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center space-x-3">
            <SkeletonLoader className="w-4 h-4 rounded-full" />
            <SkeletonLoader className={`h-8 rounded w-${Math.floor(Math.random() * 3 + 2)}/5`} />
          </div>
        ))}
      </div>
    </div>
  );
}