import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/candidate/dashboard', icon: 'dashboard' },
    { name: 'My Profile', path: '/candidate/profile', icon: 'person' },
    { name: 'Apply for Exam', path: '/candidate/apply', icon: 'assignment_add' },
    { name: 'My Applications', path: '/candidate/applications', icon: 'history_edu' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="flex flex-col h-screen fixed left-0 top-0 w-64 py-md border-r border-outline-variant/10 bg-primary dark:bg-on-primary-fixed z-50 shadow-sm">
      <div className="px-md mb-xl">
        <div className="flex items-center gap-sm">
          <span className="material-symbols-outlined text-on-primary text-h2" data-icon="shield">shield</span>
          <div className="flex flex-col">
            <span className="font-h3 text-h3 font-bold text-on-primary dark:text-primary-fixed">ExamGuard</span>
            <span className="font-label-sm text-label-sm text-on-primary/70">Identity Verification</span>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 px-sm space-y-xs">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-sm mx-xs px-sm py-sm rounded-xl transition-transform duration-150 active:scale-95 ${
                isActive
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-primary/80 dark:text-primary-fixed-dim/80 hover:text-on-primary hover:bg-primary-container/20'
              }`
            }
          >
            <span className="material-symbols-outlined" data-icon={item.icon}>{item.icon}</span>
            <span className="font-label-md text-label-md">{item.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="px-sm mt-auto pt-md border-t border-white/10 space-y-xs">
        <NavLink className="flex items-center gap-sm text-on-primary/80 dark:text-primary-fixed-dim/80 mx-xs px-sm py-sm hover:text-on-primary hover:bg-primary-container/20 mb-xs" to="/set-password">
          <span className="material-symbols-outlined" data-icon="settings">settings</span>
          <span className="font-label-md text-label-md">Settings</span>
        </NavLink>
        <a className="flex items-center gap-sm text-on-primary/80 dark:text-primary-fixed-dim/80 mx-xs px-sm py-sm hover:text-on-primary hover:bg-primary-container/20 mb-sm" href="mailto:support@examguard.in">
          <span className="material-symbols-outlined" data-icon="help">help</span>
          <span className="font-label-md text-label-md">Support</span>
        </a>
        <button 
          onClick={handleLogout}
          className="w-full mx-md bg-white/10 hover:bg-white/20 text-on-primary font-label-md text-label-md py-sm rounded-lg transition-colors flex items-center justify-center gap-sm"
          style={{ width: 'calc(100% - 2 * 24px)' }} // Subtracting margins
        >
          <span className="material-symbols-outlined" data-icon="logout">logout</span>
          Logout
        </button>
      </div>
    </aside>
  );
}
