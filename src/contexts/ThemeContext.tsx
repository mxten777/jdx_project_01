import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  actualTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ 
  children, 
  defaultTheme = 'system' 
}) => {
  const [theme, setTheme] = useState<Theme>(() => {
    // 로컬 스토리지에서 저장된 테마 불러오기
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem('vibe-edu-theme') as Theme;
      return storedTheme || defaultTheme;
    }
    return defaultTheme;
  });

  const [actualTheme, setActualTheme] = useState<'light' | 'dark'>('light');

  // 시스템 테마 감지
  const getSystemTheme = (): 'light' | 'dark' => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  };

  // 실제 적용될 테마 계산
  const calculateActualTheme = (currentTheme: Theme): 'light' | 'dark' => {
    if (currentTheme === 'system') {
      return getSystemTheme();
    }
    return currentTheme;
  };

  // 테마 변경 함수
  const handleSetTheme = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('vibe-edu-theme', newTheme);
    
    const newActualTheme = calculateActualTheme(newTheme);
    setActualTheme(newActualTheme);
    
    // HTML 요소에 테마 클래스 적용
    document.documentElement.classList.toggle('dark', newActualTheme === 'dark');
    document.documentElement.setAttribute('data-theme', newActualTheme);
  };

  // 토글 함수
  const toggleTheme = () => {
    const nextTheme: Theme = actualTheme === 'light' ? 'dark' : 'light';
    handleSetTheme(nextTheme);
  };

  // 초기 설정 및 시스템 테마 변경 감지
  useEffect(() => {
    const initialActualTheme = calculateActualTheme(theme);
    setActualTheme(initialActualTheme);
    
    // HTML에 초기 테마 적용
    document.documentElement.classList.toggle('dark', initialActualTheme === 'dark');
    document.documentElement.setAttribute('data-theme', initialActualTheme);

    // 시스템 테마 변경 감지
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = () => {
      if (theme === 'system') {
        const newSystemTheme = getSystemTheme();
        setActualTheme(newSystemTheme);
        document.documentElement.classList.toggle('dark', newSystemTheme === 'dark');
        document.documentElement.setAttribute('data-theme', newSystemTheme);
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, [theme]);

  // 테마 변경 애니메이션
  useEffect(() => {
    const enableTransitions = () => {
      const css = document.createElement('style');
      css.appendChild(
        document.createTextNode(
          `* {
            transition: background-color 0.3s ease, 
                       border-color 0.3s ease, 
                       color 0.3s ease,
                       box-shadow 0.3s ease !important;
          }`
        )
      );
      document.head.appendChild(css);

      // 애니메이션 완료 후 스타일 제거
      setTimeout(() => {
        document.head.removeChild(css);
      }, 300);
    };

    enableTransitions();
  }, [actualTheme]);

  const value = {
    theme,
    actualTheme,
    setTheme: handleSetTheme,
    toggleTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// 테마별 색상 시스템
export const themeColors = {
  light: {
    primary: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9',
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e'
    },
    background: {
      primary: '#ffffff',
      secondary: '#f8fafc',
      tertiary: '#f1f5f9'
    },
    text: {
      primary: '#0f172a',
      secondary: '#475569',
      tertiary: '#64748b'
    },
    border: {
      primary: '#e2e8f0',
      secondary: '#cbd5e1'
    }
  },
  dark: {
    primary: {
      50: '#0c1527',
      100: '#1e293b',
      200: '#334155',
      300: '#475569',
      400: '#64748b',
      500: '#94a3b8',
      600: '#cbd5e1',
      700: '#e2e8f0',
      800: '#f1f5f9',
      900: '#f8fafc'
    },
    background: {
      primary: '#0f172a',
      secondary: '#1e293b',
      tertiary: '#334155'
    },
    text: {
      primary: '#f8fafc',
      secondary: '#cbd5e1',
      tertiary: '#94a3b8'
    },
    border: {
      primary: '#334155',
      secondary: '#475569'
    }
  }
};

// 테마 유틸리티 함수들
export const getThemeColor = (
  theme: 'light' | 'dark',
  category: keyof typeof themeColors.light,
  shade?: string | number
) => {
  const colors = themeColors[theme][category];
  if (typeof colors === 'object' && shade) {
    return (colors as any)[shade];
  }
  return colors;
};

// CSS 변수 업데이트
export const updateCSSVariables = (theme: 'light' | 'dark') => {
  const root = document.documentElement;
  const colors = themeColors[theme];

  // CSS 변수로 색상 등록
  Object.entries(colors).forEach(([category, value]) => {
    if (typeof value === 'object') {
      Object.entries(value).forEach(([shade, color]) => {
        root.style.setProperty(`--color-${category}-${shade}`, color);
      });
    } else {
      root.style.setProperty(`--color-${category}`, value);
    }
  });
};