import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function CandidateLayout() {
  const location = useLocation();
  
  // Determine title based on route
  let title = "Candidate Dashboard";
  if (location.pathname.includes('/profile')) {
    title = "Complete Profile";
  } else if (location.pathname.includes('/applications')) {
    title = "My Applications";
  } else if (location.pathname.includes('/apply')) {
    title = "Apply for Exam";
  } else if (location.pathname.includes('/hall-ticket')) {
    title = "Hall Ticket";
  }

  return (
    <div className="flex min-h-screen bg-[#F5F6FA] text-on-surface">
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <Navbar title={title} />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
