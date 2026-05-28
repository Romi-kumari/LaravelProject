import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function InvigilatorSidebar() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'IN';
    const parts = name.trim().split(' ');
    return parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name.substring(0, 2).toUpperCase();
  };

  const invName     = user?.name || 'Invigilator';
  const invInitials = getInitials(invName);

  const navItems = [
    { name: 'Dashboard',         path: '/invigilator/dashboard',  icon: 'dashboard'        },
    { name: 'Verify Candidates', path: '/invigilator/verify',     icon: 'qr_code_scanner'  },
    { name: 'Attendance List',   path: '/invigilator/attendance', icon: 'fact_check'       },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="bg-[#022448] text-white font-body-md text-body-md h-full w-64 fixed left-0 top-0 flex flex-col py-md px-sm z-50 shadow-md">
      <div className="mb-xl px-xs">
        <h1 className="font-h2 text-h2 font-bold text-white">ExamGuard</h1>
        <p className="text-white/70 text-label-sm font-label-sm font-bold">Invigilator Portal</p>
      </div>
      
      <nav className="flex-grow space-y-xs">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-sm px-sm py-md transition-colors font-bold ${
                isActive
                  ? 'bg-[#1e3a5f]/40 border-l-4 border-[#ffddb2] text-white'
                  : 'text-white/70 hover:bg-[#1e3a5f]/20 hover:text-white'
              }`
            }
          >
            <span className="material-symbols-outlined" data-icon={item.icon}>{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="mt-auto px-xs pt-md border-t border-white/10 flex flex-col gap-sm">
        <div className="flex items-center gap-sm">
          <div className="w-10 h-10 rounded-full bg-[#dde3eb] flex items-center justify-center text-[#022448] font-bold text-sm shrink-0">
            {invInitials}
          </div>
          <div className="min-w-0">
            <p className="font-label-md text-white font-bold truncate">{invName}</p>
            <p className="text-label-sm text-white/60 font-bold capitalize">{user?.role || 'Invigilator'}</p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-sm px-sm py-xs text-white/70 hover:bg-[#1e3a5f]/40 hover:text-[#ffdad6] transition-colors font-bold rounded-lg mt-xs"
        >
          <span className="material-symbols-outlined" data-icon="logout">logout</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
