import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { login } = useAuth();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    // Convert confirm_password to password_confirmation for Laravel
    data.password_confirmation = data.confirm_password;

    try {
      const response = await axios.post('http://localhost:8000/api/register', data);
      login(response.data.access_token, response.data.user);
      navigate('/verify-email');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background font-body-md text-on-background min-h-screen flex flex-col">
      {/* TopAppBar */}
      <header className="bg-surface shadow-sm docked full-width top-0 z-50">
        <div className="flex justify-between items-center w-full px-md py-sm max-w-container-max mx-auto">
          <div className="font-h2 text-h2 font-bold text-primary tracking-tight">ExamGuard</div>
          <div className="flex items-center gap-xs">
            <a href="mailto:support@examguard.in" className="text-primary hover:opacity-90 transition-opacity p-base" title="Contact Support">
              <span className="material-symbols-outlined" data-icon="help_outline">help_outline</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow flex items-center justify-center px-md py-xl">
        <div className="w-full max-w-container-max bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] p-lg">
          {/* Verification Header */}
          <div className="text-center mb-xl">
            <h1 className="font-h1 text-h1 text-primary mb-xs">Create Account</h1>
            <p className="font-body-md text-body-md text-on-surface-variant">Register to apply for exams</p>
          </div>
          
          {error && (
            <div className="bg-[#ffdad6] text-[#93000a] p-sm rounded-lg mb-md text-body-sm text-center">
              {error}
            </div>
          )}

          {/* Registration Form */}
          <form className="flex flex-col gap-md" onSubmit={handleRegister}>
            {/* Full Name */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface" htmlFor="full_name">Full Name</label>
              <input className="w-full h-11 px-sm border border-[#E2E8F0] rounded-lg focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-all font-body-md text-body-md" id="full_name" name="full_name" placeholder="John Doe" type="text" required />
            </div>

            {/* Email Address */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface" htmlFor="email">Email Address</label>
              <input className="w-full h-11 px-sm border border-[#E2E8F0] rounded-lg focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-all font-body-md text-body-md" id="email" name="email" placeholder="email@example.com" type="email" required />
            </div>

            {/* Phone Number */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface" htmlFor="phone">Phone Number</label>
              <input className="w-full h-11 px-sm border border-[#E2E8F0] rounded-lg focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-all font-body-md text-body-md" id="phone" name="phone" placeholder="+1 (555) 000-0000" type="tel" required />
            </div>

            {/* Date of Birth */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface" htmlFor="dob">Date of Birth</label>
              <input className="w-full h-11 px-sm border border-[#E2E8F0] rounded-lg focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-all font-body-md text-body-md" id="dob" name="dob" type="date" required />
            </div>

            {/* Password Row */}
            <div className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="password">Password</label>
                <div className="relative">
                  <input className="w-full h-11 px-sm pr-10 border border-[#E2E8F0] rounded-lg focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-all font-body-md text-body-md" id="password" name="password" placeholder="••••••••" type={showPassword ? 'text' : 'password'} required />
                  <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="confirm_password">Confirm Password</label>
                <div className="relative">
                  <input className="w-full h-11 px-sm pr-10 border border-[#E2E8F0] rounded-lg focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-all font-body-md text-body-md" id="confirm_password" name="confirm_password" placeholder="••••••••" type={showConfirm ? 'text' : 'password'} required />
                  <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[20px]">{showConfirm ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <button 
              className="w-full bg-[#1E3A5F] text-on-primary font-label-md text-label-md h-12 rounded-lg hover:opacity-90 transition-opacity active:scale-[0.98] transition-transform mt-xs disabled:opacity-50" 
              type="submit"
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Register'}
            </button>

            {/* Redirect Link */}
            <div className="text-center mt-sm">
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Already have an account? 
                <Link className="text-primary font-label-md hover:underline ml-1" to="/login">Login</Link>
              </p>
            </div>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-transparent border-t border-outline-variant">
        <div className="flex flex-col md:flex-row justify-center items-center gap-md px-md py-lg w-full max-w-container-max mx-auto">
          <p className="font-body-sm text-body-sm text-on-surface-variant">© 2024 ExamGuard. Secure Identity Verification.</p>
          <div className="flex gap-md">
            <a className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors" href="mailto:support@examguard.in">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
