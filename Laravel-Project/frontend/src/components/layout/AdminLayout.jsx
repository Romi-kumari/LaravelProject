import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

export default function AdminLayout() {
  return (
    <div className="bg-[#F5F6FA] min-h-screen text-[#161c22]">
      <AdminSidebar />
      
      {/* TopAppBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-256px)] h-16 bg-[#f6f9ff] flex justify-between items-center px-lg border-b border-[#c4c6cf] z-40 shadow-sm">
        <div className="flex items-center w-96 relative">
          <span className="material-symbols-outlined absolute left-3 text-[#74777f]" data-icon="search">search</span>
          <input 
            className="w-full pl-10 pr-4 py-2 bg-[#eef4fc] border-none rounded-lg text-body-sm focus:ring-2 focus:ring-[#022448]/20 outline-none" 
            placeholder="Search exams, candidates, or centers..." 
            type="text"
          />
        </div>
        <div className="flex items-center gap-md">
          <button className="text-[#43474e] hover:text-[#022448] transition-colors">
            <span className="material-symbols-outlined" data-icon="notifications">notifications</span>
          </button>
          <button className="text-[#43474e] hover:text-[#022448] transition-colors">
            <span className="material-symbols-outlined" data-icon="settings">settings</span>
          </button>
          <div className="h-8 w-[1px] bg-[#c4c6cf]"></div>
          <img 
            alt="Admin Profile" 
            className="w-10 h-10 rounded-full object-cover border-2 border-[#adc8f5]" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDjOoTXbTyMFw1WD3m_Wud8oNN4mussD8hnUWW03HUchR1b31ql-uVPcZLzfUOVFHwbWx4v7W28K5LnvJbCeCJlQT9F9-P-gKD--zKeEaI6Eg6EZtYj3Lxy-nqFf4sbkdeLKRFKEZcDhJG-fbOvGLORJiIAQhGOHdqzZkcg8q0gv5SkDhTQ25A8qS_zOGKY5z8PU_lRgoVZjHGqsf2Kc6XSTO2Le6r7JzVPQWEVosXTlycMO7zAD1kNuH9XZsdxhyO-dB606RxuKGZ1" 
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="ml-64 pt-16 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
