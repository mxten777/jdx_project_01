import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  BookOpen, 
  BarChart3, 
  Settings, 
  Shield, 
  Bell,
  Activity,
  Trash2,
  Edit,
  Plus,
  Search
} from 'lucide-react';
import AdvancedAnalyticsDashboard from '../components/AdvancedAnalyticsDashboard';
import { StudySession } from '../components/RealtimeCollaboration';

interface AdminPageProps {}

// 관리자 메뉴 탭
type AdminTab = 'dashboard' | 'users' | 'content' | 'analytics' | 'settings' | 'realtime';

// 사용자 관리 데이터
interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  lastLogin: Date;
  totalQuizzes: number;
  averageScore: number;
}

const mockUsers: UserData[] = [
  {
    id: '1',
    name: '김학습',
    email: 'student1@example.com',
    role: 'student',
    status: 'active',
    lastLogin: new Date('2025-10-02T10:30:00'),
    totalQuizzes: 45,
    averageScore: 85
  },
  {
    id: '2',
    name: '이교육',
    email: 'teacher1@example.com',
    role: 'teacher',
    status: 'active',
    lastLogin: new Date('2025-10-02T09:15:00'),
    totalQuizzes: 0,
    averageScore: 0
  },
  {
    id: '3',
    name: '박관리',
    email: 'admin1@example.com',
    role: 'admin',
    status: 'active',
    lastLogin: new Date('2025-10-02T08:00:00'),
    totalQuizzes: 0,
    averageScore: 0
  }
];

// 콘텐츠 관리 데이터
interface ContentData {
  id: string;
  title: string;
  type: 'quiz' | 'lesson' | 'video';
  category: string;
  status: 'published' | 'draft' | 'archived';
  views: number;
  rating: number;
  createdAt: Date;
}

const mockContent: ContentData[] = [
  {
    id: '1',
    title: 'SQL 기초 강의',
    type: 'lesson',
    category: '데이터베이스',
    status: 'published',
    views: 2340,
    rating: 4.8,
    createdAt: new Date('2025-09-15')
  },
  {
    id: '2',
    title: '알고리즘 퀴즈 1단계',
    type: 'quiz',
    category: '알고리즘',
    status: 'published',
    views: 1890,
    rating: 4.6,
    createdAt: new Date('2025-09-20')
  }
];

const AdminPage: React.FC<AdminPageProps> = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');

  // 탭 메뉴 설정
  const tabs = [
    { id: 'dashboard' as AdminTab, label: '대시보드', icon: <BarChart3 size={20} /> },
    { id: 'users' as AdminTab, label: '사용자 관리', icon: <Users size={20} /> },
    { id: 'content' as AdminTab, label: '콘텐츠 관리', icon: <BookOpen size={20} /> },
    { id: 'analytics' as AdminTab, label: '고급 분석', icon: <Activity size={20} /> },
    { id: 'realtime' as AdminTab, label: '실시간 협업', icon: <Bell size={20} /> },
    { id: 'settings' as AdminTab, label: '시스템 설정', icon: <Settings size={20} /> }
  ];

  // 사용자 필터링
  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  // 사용자 상태 업데이트
  const updateUserStatus = (userId: string, newStatus: UserData['status']) => {
    console.log(`Updating user ${userId} status to ${newStatus}`);
  };

  // 사용자 역할 변경
  const updateUserRole = (userId: string, newRole: UserData['role']) => {
    console.log(`Updating user ${userId} role to ${newRole}`);
  };

  // 대시보드 컴포넌트
  const DashboardTab = () => (
    <div className="space-y-6">
      {/* 시스템 개요 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">총 사용자</p>
              <p className="text-2xl font-bold text-gray-900">15,420</p>
            </div>
            <Users className="text-blue-500" size={32} />
          </div>
          <p className="text-green-600 text-sm mt-2">+12% 지난달 대비</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">활성 세션</p>
              <p className="text-2xl font-bold text-gray-900">1,243</p>
            </div>
            <Activity className="text-green-500" size={32} />
          </div>
          <p className="text-green-600 text-sm mt-2">+8% 지난주 대비</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">총 콘텐츠</p>
              <p className="text-2xl font-bold text-gray-900">892</p>
            </div>
            <BookOpen className="text-purple-500" size={32} />
          </div>
          <p className="text-blue-600 text-sm mt-2">+25 이번 주</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">시스템 상태</p>
              <p className="text-2xl font-bold text-green-600">정상</p>
            </div>
            <Shield className="text-green-500" size={32} />
          </div>
          <p className="text-gray-600 text-sm mt-2">99.9% 가동률</p>
        </div>
      </div>

      {/* 최근 활동 */}
      <div className="bg-white rounded-lg p-6 shadow-md">
        <h3 className="text-lg font-semibold mb-4">최근 시스템 활동</h3>
        <div className="space-y-3">
          {[
            { time: '2분 전', event: '새로운 사용자 등록: 홍길동', type: 'user' },
            { time: '15분 전', event: '콘텐츠 업로드: JavaScript 기초', type: 'content' },
            { time: '1시간 전', event: '스터디 세션 종료: React 스터디그룹', type: 'session' },
            { time: '2시간 전', event: '시스템 백업 완료', type: 'system' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className={`w-2 h-2 rounded-full ${
                activity.type === 'user' ? 'bg-blue-500' :
                activity.type === 'content' ? 'bg-green-500' :
                activity.type === 'session' ? 'bg-purple-500' : 'bg-gray-500'
              }`} />
              <div className="flex-1">
                <p className="text-sm text-gray-900">{activity.event}</p>
                <p className="text-xs text-gray-600">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // 사용자 관리 컴포넌트
  const UsersTab = () => (
    <div className="space-y-6">
      {/* 검색 및 필터 */}
      <div className="bg-white rounded-lg p-6 shadow-md">
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex-1 relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="사용자 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">모든 역할</option>
            <option value="student">학습자</option>
            <option value="teacher">교육자</option>
            <option value="admin">관리자</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Plus size={16} />
            <span>사용자 추가</span>
          </button>
        </div>
      </div>

      {/* 사용자 테이블 */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  사용자
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  역할
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  상태
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  마지막 로그인
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  성과
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  작업
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {user.name.charAt(0)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user.id, e.target.value as UserData['role'])}
                      className="text-sm border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="student">학습자</option>
                      <option value="teacher">교육자</option>
                      <option value="admin">관리자</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={user.status}
                      onChange={(e) => updateUserStatus(user.id, e.target.value as UserData['status'])}
                      className={`text-sm border rounded px-2 py-1 ${
                        user.status === 'active' ? 'text-green-800 bg-green-100 border-green-300' :
                        user.status === 'inactive' ? 'text-gray-800 bg-gray-100 border-gray-300' :
                        'text-red-800 bg-red-100 border-red-300'
                      }`}
                    >
                      <option value="active">활성</option>
                      <option value="inactive">비활성</option>
                      <option value="suspended">정지</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.lastLogin.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.role === 'student' ? (
                      <div>
                        <div>퀴즈: {user.totalQuizzes}개</div>
                        <div>평균: {user.averageScore}점</div>
                      </div>
                    ) : (
                      <span className="text-gray-500">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Edit size={16} />
                      </button>
                      <button className="text-red-600 hover:text-red-900">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 콘텐츠 관리 컴포넌트
  const ContentTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg p-6 shadow-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">콘텐츠 관리</h3>
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2">
            <Plus size={16} />
            <span>새 콘텐츠</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockContent.map((content) => (
            <div key={content.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className={`px-2 py-1 text-xs rounded-full ${
                  content.type === 'quiz' ? 'bg-blue-100 text-blue-800' :
                  content.type === 'lesson' ? 'bg-green-100 text-green-800' :
                  'bg-purple-100 text-purple-800'
                }`}>
                  {content.type === 'quiz' ? '퀴즈' : content.type === 'lesson' ? '강의' : '비디오'}
                </span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  content.status === 'published' ? 'bg-green-100 text-green-800' :
                  content.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {content.status === 'published' ? '게시됨' : 
                   content.status === 'draft' ? '초안' : '보관됨'}
                </span>
              </div>
              
              <h4 className="font-medium text-gray-900 mb-2">{content.title}</h4>
              <p className="text-sm text-gray-600 mb-3">{content.category}</p>
              
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>{content.views.toLocaleString()} 조회</span>
                <span>★ {content.rating}</span>
              </div>
              
              <div className="flex space-x-2 mt-4">
                <button className="flex-1 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200">
                  편집
                </button>
                <button className="flex-1 px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200">
                  삭제
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const RealtimeTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg p-6 shadow-md">
        <h3 className="text-lg font-semibold mb-4">실시간 협업 관리</h3>
        <StudySession />
      </div>
    </div>
  );

  const SettingsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg p-6 shadow-md">
        <h3 className="text-lg font-semibold mb-4">시스템 설정</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-3">일반 설정</h4>
            <div className="space-y-3">
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">신규 사용자 자동 승인</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">이메일 알림 활성화</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">유지보수 모드</span>
              </label>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium mb-3">보안 설정</h4>
            <div className="space-y-3">
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">2단계 인증 강제</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">세션 타임아웃 (30분)</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">IP 화이트리스트</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">관리자 패널</h1>
          <p className="text-gray-600 mt-2">시스템 전체를 관리하고 모니터링하세요</p>
        </div>

        {/* 탭 메뉴 */}
        <div className="flex space-x-1 mb-8 bg-white rounded-lg p-1 shadow-md">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* 탭 콘텐츠 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'dashboard' && <DashboardTab />}
            {activeTab === 'users' && <UsersTab />}
            {activeTab === 'content' && <ContentTab />}
            {activeTab === 'analytics' && <AdvancedAnalyticsDashboard />}
            {activeTab === 'realtime' && <RealtimeTab />}
            {activeTab === 'settings' && <SettingsTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminPage;