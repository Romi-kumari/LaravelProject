import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import InvigilatorSidebar from './InvigilatorSidebar';

export default function InvigilatorLayout() {
  const location = useLocation();
  
  // Determine title based on route
  let title = "Dashboard";
  if (location.pathname.includes('/verify')) {
    title = "Verify Candidates";
  } else if (location.pathname.includes('/attendance')) {
    title = "Attendance List";
  }

  return (
    <div className="flex min-h-screen bg-[#F5F6FA] text-[#161c22]">
      <InvigilatorSidebar />
      
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* TopNavBar */}
        <header className="bg-white text-[#022448] font-h3 text-h3 fixed top-0 right-0 w-[calc(100%-16rem)] z-40 border-b border-[#c4c6cf] shadow-sm flex justify-between items-center h-16 px-md">
          <div className="flex items-center gap-xs">
            <span className="font-bold text-[#022448]">{title}</span>
          </div>
          <div className="flex items-center gap-md">
            <button className="material-symbols-outlined text-[#43474e] hover:bg-[#eef4fc] p-xs rounded-full transition-all active:scale-95" data-icon="notifications">notifications</button>
            <button className="material-symbols-outlined text-[#43474e] hover:bg-[#eef4fc] p-xs rounded-full transition-all active:scale-95" data-icon="settings">settings</button>
            <div className="flex items-center gap-sm ml-sm cursor-pointer hover:opacity-80 transition-opacity">
              <span className="text-label-md text-[#43474e] font-bold">AM</span>
              <div className="w-8 h-8 rounded-xl bg-[#1e3a5f] text-white flex items-center justify-center font-bold text-label-sm">AM</div>
            </div>
          </div>
        </header>

        <main className="flex-1 pt-16">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
