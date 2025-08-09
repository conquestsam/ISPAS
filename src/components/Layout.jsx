import { observer } from 'mobx-react-lite';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  User, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Home,
  UserCheck,
  FileText,
  BarChart3
} from 'lucide-react';
import authStore from '../stores/authStore.js';
import { useState } from 'react';
import toast from 'react-hot-toast';

const Layout = observer(() => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, userRole, logout } = authStore;

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const getNavigationItems = () => {
    const baseItems = [
      { path: '/dashboard', icon: Home, label: 'Dashboard' }
    ];

    switch (userRole) {
      case 'student':
        return [
          ...baseItems,
          { path: '/profile', icon: User, label: 'My Profile' },
          { path: '/allocation', icon: UserCheck, label: 'My Allocation' },
          { path: '/browse-supervisors', icon: Users, label: 'Browse Supervisors' }
        ];
      
      case 'supervisor':
        return [
          ...baseItems,
          { path: '/profile', icon: User, label: 'My Profile' },
          { path: '/my-students', icon: Users, label: 'My Students' },
          { path: '/browse-students', icon: Users, label: 'Browse Students' }
        ];
      
      case 'admin':
        return [
          ...baseItems,
          { path: '/users', icon: Users, label: 'User Management' },
          { path: '/allocations', icon: UserCheck, label: 'Allocations' },
          { path: '/matching', icon: BarChart3, label: 'Matching System' },
          { path: '/reports', icon: FileText, label: 'Reports' }
        ];
      
      default:
        return baseItems;
    }
  };

  const navigationItems = getNavigationItems();

  const NavItem = ({ item, mobile = false }) => (
    <NavLink
      to={item.path}
      onClick={() => mobile && setSidebarOpen(false)}
      className={({ isActive }) =>
        `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
          isActive
            ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`
      }
    >
      <item.icon className="w-5 h-5 mr-3" />
      {item.label}
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden bg-black bg-opacity-50 transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 sm:w-72 lg:w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:flex-shrink-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-4 border-b border-gray-200">
          <div className="flex items-center">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm sm:text-base">IS</span>
            </div>
            <span className="ml-2 text-lg sm:text-xl font-semibold text-gray-900">ISPAS</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 sm:px-6 lg:px-4 py-6 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => (
            <NavItem key={item.path} item={item} mobile />
          ))}
        </nav>

        {/* User section */}
        <div className="border-t border-gray-200 p-4 sm:p-6 lg:p-4">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm sm:text-base font-medium text-gray-700 truncate">{user?.fullName}</p>
              <p className="text-xs sm:text-sm text-gray-500 capitalize">{userRole}</p>
            </div>
          </div>
          
          <div className="space-y-1">
            <NavLink
              to="/settings"
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors duration-200"
            >
              <Settings className="w-4 h-4 mr-3" />
              Settings
            </NavLink>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 hover:text-red-700 transition-colors duration-200"
            >
              <LogOut className="w-4 h-4 mr-3" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 lg:flex-1 min-w-0">
        {/* Top navigation */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden hover:bg-gray-100 rounded-md transition-colors duration-200"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200" />
              <div className="flex items-center gap-x-4 overflow-hidden">
                <span className="text-sm text-gray-500 truncate">
                  Welcome back, {user?.fullName}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-4 sm:py-6 lg:py-8 px-4 sm:px-6 lg:px-8 max-w-full overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
});

export default Layout;