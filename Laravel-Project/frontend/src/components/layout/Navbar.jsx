import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Navbar({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Generate initials from user name (e.g., "John Doe" -> "JD")
  const getInitials = (name) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const userName = user?.name || 'User';
  const userRole = user?.role || 'student';
  const userInitials = getInitials(userName);

  const handleLogout = () => {
    logout();
    if (userRole === 'admin') {
      navigate('/admin-login');
    } else {
      navigate('/login');
    }
  };

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="flex justify-between items-center w-full px-lg py-sm sticky top-0 bg-white border-b border-[#c4c6cf] shadow-sm z-40">
      <div className="flex items-center">
        <h1 className="font-h2 text-[22px] font-bold text-[#022448] tracking-tight">{title}</h1>
      </div>
      
      {/* Premium User Profile Pill */}
      <div className="relative" ref={dropdownRef}>
        <button 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="group flex items-center gap-sm bg-white hover:bg-slate-50 border border-[#c4c6cf] pl-md pr-xs py-1.5 rounded-full transition-all duration-200 active:scale-95 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
        >
          <div className="flex flex-col items-end mr-xs">
            <span className="font-label-md text-[13px] text-[#161c22] font-bold">{userName}</span>
            <span className="text-[10px] text-white bg-[#022448] px-2 py-0.5 rounded-full mt-0.5 font-bold tracking-wide capitalize">
              {userRole}
            </span>
          </div>
          
          <div className="relative">
            {/* Avatar */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#022448] to-[#1e3a5f] text-white flex items-center justify-center font-h3 font-bold border-2 border-white shadow-sm transition-transform group-hover:scale-105 overflow-hidden">
              {user?.profile_photo_path ? (
                <img 
                  src={user.profile_photo_path.startsWith('http') ? user.profile_photo_path : `http://localhost:8000${user.profile_photo_path}`} 
                  alt="Profile" 
                  className="w-full h-full object-cover" 
                />
              ) : (
                userInitials
              )}
            </div>
            {/* Online Indicator */}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
          
          {/* Dropdown Chevron */}
          <span className={`material-symbols-outlined text-[#74777f] group-hover:text-[#022448] transition-transform duration-200 text-[20px] mr-xs ${isDropdownOpen ? 'rotate-180' : ''}`}>
            expand_more
          </span>
        </button>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div className="absolute right-0 mt-xs w-56 bg-white border border-[#c4c6cf] rounded-xl shadow-xl py-xs z-50 animate-slide-in">
            <div className="px-md py-sm border-b border-[#c4c6cf]">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Signed in as</p>
              <p className="font-label-md font-bold text-[#161c22] truncate">{userName}</p>
              <p className="text-[12px] text-gray-500 truncate">{user?.email}</p>
            </div>
            
            <div className="py-xs">
              {userRole === 'student' && (
                <Link 
                  to="/candidate/profile" 
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-sm px-md py-sm text-body-sm text-[#161c22] hover:bg-[#eef4fc] transition-colors"
                >
                  <span className="material-symbols-outlined text-[#5c5e62] text-[18px]">person</span>
                  <span>My Profile</span>
                </Link>
              )}
              
              <Link 
                to="/set-password" 
                onClick={() => setIsDropdownOpen(false)}
                className="flex items-center gap-sm px-md py-sm text-body-sm text-[#161c22] hover:bg-[#eef4fc] transition-colors"
              >
                <span className="material-symbols-outlined text-[#5c5e62] text-[18px]">settings</span>
                <span>Change Password</span>
              </Link>
            </div>
            
            <div className="border-t border-[#c4c6cf] py-xs">
              <button 
                onClick={() => {
                  setIsDropdownOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-sm px-md py-sm text-body-sm text-[#ba1a1a] hover:bg-[#ffdad6]/20 transition-colors text-left"
              >
                <span className="material-symbols-outlined text-[#ba1a1a] text-[18px]">logout</span>
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
