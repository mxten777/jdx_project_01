import type { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navigation from './Navigation';
import { OnlineUsers, RealtimeChat } from './RealtimeCollaboration';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 theme-transition bg-theme-primary">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
      
      {/* 실시간 협업 컴포넌트 */}
      <div className="fixed top-20 right-4 z-40">
        <OnlineUsers />
      </div>
      
      <RealtimeChat />
    </div>
  );
}