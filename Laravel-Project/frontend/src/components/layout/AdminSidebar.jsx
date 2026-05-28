import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminSidebar() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'AD';
    const parts = name.trim().split(' ');
    return parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name.substring(0, 2).toUpperCase();
  };

  const adminName = user?.name || 'Admin User';
  const adminInitials = getInitials(adminName);

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard' },
    { name: 'Exams', path: '/admin/exams', icon: 'assignment' },
    { name: 'Centers & Invigilators', path: '/admin/centers', icon: 'corporate_fare' },
    { name: 'Registrations', path: '/admin/registrations', icon: 'group_add' },
    { name: 'Hall Tickets', path: '/admin/hall-tickets', icon: 'confirmation_number' },
    { name: 'Live Monitor', path: '/admin/monitor', icon: 'monitoring' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-[#022448] flex flex-col py-lg px-sm z-50">
      <div className="mb-xl px-sm">
        <h1 className="text-white text-h2 font-h1 leading-tight">ExamGuard</h1>
        <p className="text-white/60 font-body-sm">Admin Portal</p>
      </div>
      
      <nav className="flex-1 space-y-base">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-sm px-sm py-sm rounded-lg transition-colors ${
                isActive
                  ? 'bg-[#1e3a5f] text-[#8aa4cf] font-bold'
                  : 'text-[#8aa4cf]/70 font-medium hover:bg-[#1e3a5f]/20 hover:text-[#8aa4cf]'
              }`
            }
          >
            <span className="material-symbols-outlined" data-icon={item.icon}>{item.icon}</span>
            <span className="text-body-md font-body-md">{item.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="mt-auto px-sm pt-lg border-t border-white/10 flex flex-col gap-sm">
        <div className="flex items-center gap-sm">
          <div className="w-10 h-10 rounded-full bg-[#adc8f5] flex items-center justify-center text-[#022448] font-bold text-sm shrink-0">
            {adminInitials}
          </div>
          <div className="min-w-0">
            <p className="text-white font-label-md truncate">{adminName}</p>
            <p className="text-white/60 text-[10px] capitalize">{user?.role || 'Admin'}</p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-sm px-sm py-xs text-white/70 hover:bg-[#1e3a5f]/40 hover:text-[#ffdad6] transition-colors font-medium rounded-lg mt-xs"
        >
          <span className="material-symbols-outlined" data-icon="logout">logout</span>
          <span className="text-body-md">Logout</span>
        </button>
      </div>
    </aside>
  );
}
