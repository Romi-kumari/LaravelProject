import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function SetNewPassword() {
  const navigate = useNavigate();
  const { user, token, login } = useAuth();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const getStrength = (pass) => {
    if (!pass) return { score: 0, text: 'None', color: 'bg-[#dde3eb]' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 2) return { score, text: 'Weak', color: 'bg-[#ba1a1a]', progress: 'w-1/3' };
    if (score <= 4) return { score, text: 'Medium', color: 'bg-[#edbf7f]', progress: 'w-2/3' };
    return { score, text: 'Strong', color: 'bg-[#15803d]', progress: 'w-full' };
  };

  const strength = getStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        'http://localhost:8000/api/set-new-password',
        {
          password: password,
          password_confirmation: confirmPassword
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setSuccess('Password updated successfully! Redirecting...');
      
      // Update local storage user details
      const updatedUser = { ...user, password_change_required: false };
      login(token, updatedUser);

      setTimeout(() => {
        if (user?.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (user?.role === 'invigilator') {
          navigate('/invigilator/dashboard');
        } else {
          navigate('/candidate/dashboard');
        }
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-body-md text-[#161c22] bg-[#F5F6FA]">
      {/* Header Warning Banner */}
      <div className="w-full bg-[#FEF3C7] border-l-[4px] border-[#D97706] px-sm py-xs">
        <div className="max-w-screen-xl mx-auto flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D97706] text-[20px]" data-icon="lock">lock</span>
          <p className="text-[#D97706] text-label-md font-bold">You are using a temporary password. Please set a new password to continue.</p>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center px-sm py-xl">
        <div className="w-full max-w-[420px] bg-[#ffffff] rounded-xl border border-[#c4c6cf] shadow-sm overflow-hidden">
          
          {/* Logo Section */}
          <div className="px-lg pt-lg pb-sm text-center">
            <div className="flex justify-center mb-md">
              <div className="w-12 h-12 bg-[#022448] rounded-xl flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-[32px]" data-icon="shield">shield</span>
              </div>
            </div>
            <h1 className="text-h2 font-bold text-[#161c22] mb-xs">Set New Password</h1>
            <p className="text-body-sm text-[#43474e]">Choose a secure password for your account</p>
          </div>

          {error && (
            <div className="mx-lg bg-[#ffdad6] text-[#93000a] p-sm rounded-lg mb-md text-body-sm text-center font-bold">
              {error}
            </div>
          )}

          {success && (
            <div className="mx-lg bg-emerald-50 text-emerald-700 p-sm rounded-lg mb-md text-body-sm text-center font-bold">
              {success}
            </div>
          )}

          {/* Form Section */}
          <form className="px-lg pb-lg flex flex-col gap-md" onSubmit={handleSubmit}>
            
            {/* New Password Field */}
            <div className="flex flex-col gap-base">
              <label className="text-label-sm text-[#43474e] font-bold">New Password</label>
              <div className="relative">
                <input 
                  className="w-full h-12 px-sm pr-10 border border-[#c4c6cf] rounded-xl bg-[#eef4fc] focus:outline-none focus:ring-2 focus:ring-[#022448] focus:border-transparent text-body-md transition-all" 
                  placeholder="Enter your new password" 
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#43474e]" 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <span className="material-symbols-outlined" data-icon={showPassword ? 'visibility_off' : 'visibility'}>
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className="flex flex-col gap-base">
              <label className="text-label-sm text-[#43474e] font-bold">Confirm New Password</label>
              <div className="relative">
                <input 
                  className="w-full h-12 px-sm pr-10 border border-[#c4c6cf] rounded-xl bg-[#eef4fc] focus:outline-none focus:ring-2 focus:ring-[#022448] focus:border-transparent text-body-md transition-all" 
                  placeholder="Re-type your new password" 
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button 
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#43474e]" 
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <span className="material-symbols-outlined" data-icon={showConfirmPassword ? 'visibility_off' : 'visibility'}>
                    {showConfirmPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Password Strength */}
            <div className="flex flex-col gap-xs">
              <div className="flex justify-between items-center">
                <span className="text-label-sm text-[#43474e] font-bold">Password strength</span>
                <span className={`text-label-sm font-bold ${password ? 'text-[#161c22]' : 'text-gray-400'}`}>
                  {strength.text}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#dde3eb] rounded-full flex overflow-hidden">
                <div className={`h-full ${strength.color} ${strength.progress} transition-all duration-300`}></div>
              </div>
              <p className="text-[11px] text-[#43474e] leading-tight">
                Must contain at least 8 characters, one uppercase letter, and one special symbol.
              </p>
            </div>

            {/* Submit Action */}
            <button 
              className="w-full h-12 bg-[#022448] text-white font-label-md rounded-xl hover:opacity-90 transition-colors shadow-sm mt-xs flex items-center justify-center gap-sm disabled:opacity-50" 
              type="submit"
              disabled={loading}
            >
              {loading ? 'Setting Password...' : 'Set Password & Continue'}
            </button>
          </form>

          {/* Card Footer Decor */}
          <div className="px-lg pb-md border-t border-[#c4c6cf] pt-md flex justify-center items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-outline opacity-50" data-icon="lock">lock</span>
            <span className="text-[12px] text-[#74777f] uppercase tracking-widest font-semibold">End-to-End Encrypted</span>
          </div>
        </div>
      </main>

      {/* Footer Security Information */}
      <footer className="py-md text-center">
        <p className="text-label-sm text-[#74777f] font-bold">
          Need help? Contact <a className="text-[#022448] hover:underline" href="mailto:support@examguard.in">ExamGuard Support</a>
        </p>
      </footer>
    </div>
  );
}
