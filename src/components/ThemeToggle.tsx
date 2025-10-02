import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle: React.FC = () => {
  const { actualTheme, toggleTheme } = useTheme();

  return (
    <div className="relative">
      {/* 간단한 토글 버튼 */}
      <motion.button
        onClick={toggleTheme}
        className="p-2 rounded-lg bg-theme-secondary border border-theme-primary 
                   hover:bg-theme-tertiary theme-transition"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title={`현재: ${actualTheme === 'light' ? '라이트' : '다크'} 모드`}
      >
        <motion.span
          key={actualTheme}
          initial={{ rotate: -180, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-xl block"
        >
          {actualTheme === 'light' ? '🌙' : '☀️'}
        </motion.span>
      </motion.button>
    </div>
  );
};

export default ThemeToggle;

// 고급 테마 선택기 컴포넌트
export const ThemeSelector: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const themeOptions = [
    { 
      value: 'light' as const, 
      label: '라이트', 
      icon: '☀️',
      description: '밝은 테마'
    },
    { 
      value: 'dark' as const, 
      label: '다크', 
      icon: '🌙',
      description: '어두운 테마'
    },
    { 
      value: 'system' as const, 
      label: '시스템', 
      icon: '💻',
      description: '시스템 설정 따르기'
    }
  ];

  return (
    <div className="p-4 bg-theme-secondary rounded-xl border border-theme-primary">
      <h3 className="text-heading-md text-theme-primary mb-3">테마 설정</h3>
      <div className="space-y-2">
        {themeOptions.map((option) => (
          <motion.button
            key={option.value}
            onClick={() => setTheme(option.value)}
            className={`
              w-full p-3 rounded-lg border theme-transition text-left
              ${theme === option.value
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                : 'border-theme-primary bg-theme-primary hover:bg-theme-tertiary'
              }
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{option.icon}</span>
              <div>
                <div className="font-semibold text-theme-primary">
                  {option.label}
                </div>
                <div className="text-sm text-theme-secondary">
                  {option.description}
                </div>
              </div>
              {theme === option.value && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-auto"
                >
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                </motion.div>
              )}
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

// 다크모드 상태 표시기
export const ThemeIndicator: React.FC = () => {
  const { actualTheme } = useTheme();

  return (
    <motion.div
      className="fixed bottom-4 right-4 z-50 glass-effect rounded-full p-2"
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1 }}
    >
      <div className="flex items-center space-x-2 text-sm">
        <span className="text-lg">
          {actualTheme === 'light' ? '☀️' : '🌙'}
        </span>
        <span className="text-theme-secondary">
          {actualTheme === 'light' ? 'Light' : 'Dark'}
        </span>
      </div>
    </motion.div>
  );
};

// 테마 미리보기 컴포넌트
export const ThemePreview: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => {
  return (
    <div className={`${theme} w-full h-32 rounded-lg border p-4 space-y-2`}>
      <div className="bg-theme-primary rounded p-2">
        <div className="h-2 bg-theme-secondary rounded w-3/4"></div>
      </div>
      <div className="bg-theme-secondary rounded p-2">
        <div className="h-1 bg-theme-tertiary rounded w-1/2"></div>
        <div className="h-1 bg-theme-tertiary rounded w-2/3 mt-1"></div>
      </div>
      <div className="flex space-x-2">
        <div className="w-8 h-8 bg-blue-500 rounded"></div>
        <div className="w-8 h-8 bg-green-500 rounded"></div>
        <div className="w-8 h-8 bg-purple-500 rounded"></div>
      </div>
    </div>
  );
};