import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import SetNewPassword from './pages/auth/SetNewPassword';
import AdminLogin from './pages/auth/AdminLogin';

import CandidateLayout from './components/layout/CandidateLayout';
import Dashboard from './pages/candidate/Dashboard';
import Profile from './pages/candidate/Profile';
import Apply from './pages/candidate/Apply';
import Applications from './pages/candidate/Applications';
import HallTicket from './pages/candidate/HallTicket';

import InvigilatorLayout from './components/layout/InvigilatorLayout';
import InvigilatorDashboard from './pages/invigilator/Dashboard';
import VerifyCandidates from './pages/invigilator/VerifyCandidates';
import AttendanceList from './pages/invigilator/AttendanceList';

import AdminLayout from './components/layout/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import ManageExams from './pages/admin/ManageExams';
import Centers from './pages/admin/Centers';
import Registrations from './pages/admin/Registrations';
import HallTickets from './pages/admin/HallTickets';
import LiveMonitor from './pages/admin/LiveMonitor';

import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/set-password" element={<SetNewPassword />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          
          {/* Candidate Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/candidate" element={<CandidateLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="profile" element={<Profile />} />
              <Route path="apply" element={<Apply />} />
              <Route path="applications" element={<Applications />} />
              <Route path="hall-ticket/:id" element={<HallTicket />} />
            </Route>
          </Route>
          
          {/* Invigilator Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['invigilator']} />}>
            <Route path="/invigilator" element={<InvigilatorLayout />}>
              <Route path="dashboard" element={<InvigilatorDashboard />} />
              <Route path="verify" element={<VerifyCandidates />} />
              <Route path="attendance" element={<AttendanceList />} />
            </Route>
          </Route>

          {/* Admin Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="exams" element={<ManageExams />} />
              <Route path="centers" element={<Centers />} />
              <Route path="registrations" element={<Registrations />} />
              <Route path="hall-tickets" element={<HallTickets />} />
              <Route path="monitor" element={<LiveMonitor />} />
              {/* Add more admin routes here as they are built */}
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
