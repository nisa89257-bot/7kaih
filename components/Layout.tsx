import React from 'react';
import { User, UserRole } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  FileText, 
  LogOut, 
  Menu,
  X
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User;
  onLogout: () => void;
  currentView: string;
  onChangeView: (view: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentUser, 
  onLogout,
  currentView,
  onChangeView 
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'students', label: 'Data Siswa', icon: GraduationCap, roles: [UserRole.ADMIN, UserRole.TEACHER] },
    { id: 'teachers', label: 'Data Wali Kelas', icon: Users, roles: [UserRole.ADMIN] },
    { id: 'journal', label: 'Isi Jurnal', icon: BookOpen, roles: [UserRole.STUDENT, UserRole.TEACHER] },
    { id: 'reports', label: 'Laporan Bulanan', icon: FileText, roles: [UserRole.ADMIN, UserRole.TEACHER] },
    // Only Admin can see User Management, mapped to 'users' view but handled in teacher list mostly for simplicity
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-primary text-white p-4 flex justify-between items-center shadow-md no-print">
        <h1 className="font-bold text-lg">SDN 5 Bilato</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        bg-white w-full md:w-64 flex-shrink-0 border-r border-gray-200 transition-all duration-300 ease-in-out
        fixed md:sticky top-0 h-screen z-50 overflow-y-auto
        ${isMobileMenuOpen ? 'left-0' : '-left-full md:left-0'}
        no-print
      `}>
        <div className="p-6 border-b border-gray-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3 shadow-lg">
            5B
          </div>
          <h2 className="text-center font-bold text-gray-800 leading-tight">JURNAL 7 KEBIASAAN</h2>
          <p className="text-xs text-center text-gray-500 mt-1">Anak Indonesia Hebat</p>
        </div>

        <div className="p-4">
          <div className="mb-6 px-4 py-3 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-xs text-gray-500 uppercase font-semibold">Login Sebagai</p>
            <p className="font-medium text-primary truncate">{currentUser.fullName}</p>
            <p className="text-xs text-gray-400 capitalize">{currentUser.role === UserRole.STUDENT ? 'Siswa/Ortu' : currentUser.role.toLowerCase()}</p>
            {currentUser.className && <p className="text-xs text-gray-400">Kelas {currentUser.className}</p>}
          </div>

          <nav className="space-y-1">
            {filteredMenu.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  onChangeView(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  currentView === item.id 
                    ? 'bg-primary text-white shadow-md' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-100 bg-white">
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden p-4 md:p-8 w-full">
        {children}
      </main>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};
