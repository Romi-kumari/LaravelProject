import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect based on their actual role if they try to access the wrong area
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'invigilator') return <Navigate to="/invigilator/dashboard" replace />;
    if (user.role === 'student') return <Navigate to="/candidate/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  // If role is student, ensure email is verified
  if (user.role === 'student' && !user.email_verified_at) {
      return <Navigate to="/verify-email" replace />;
  }

  return <Outlet />;
}
