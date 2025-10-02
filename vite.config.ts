import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // 라이브러리를 별도 청크로 분리
          'react-vendor': ['react', 'react-dom'],
          'router-vendor': ['react-router-dom'],
          'chart-vendor': ['chart.js', 'react-chartjs-2'],
          'animation-vendor': ['framer-motion'],
          'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore']
        }
      }
    },
    // 청크 크기 경고 임계값 조정
    chunkSizeWarningLimit: 600,
    // CSS 코드 스플리팅
    cssCodeSplit: true,
    // 소스맵 최적화
    sourcemap: false,
    // 압축 최적화
    minify: 'terser'
  },
  // 개발 서버 최적화
  server: {
    hmr: {
      overlay: false
    }
  },
  // 프리로딩 최적화
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'framer-motion']
  }
})
