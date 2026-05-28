import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
  const [role, setRole] = useState('student');
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    data.role = role;

    try {
      const response = await axios.post('http://localhost:8000/api/login', data);
      login(response.data.access_token, response.data.user);
      
      if (response.data.user.password_change_required) {
        navigate('/set-password');
      } else if (role === 'student') {
        navigate('/candidate/dashboard');
      } else if (role === 'invigilator') {
        navigate('/invigilator/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotStatus('');
    try {
      await axios.post('http://localhost:8000/api/forgot-password', { email: forgotEmail });
      setForgotStatus('success');
    } catch (err) {
      setForgotStatus('error');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Navigation Anchor */}
      <header className="bg-surface dark:bg-inverse-surface shadow-sm fixed top-0 w-full z-50">
        <div className="flex justify-between items-center w-full px-md py-sm max-w-container-max mx-auto">
          <div className="font-h2 text-h2 font-bold text-primary dark:text-inverse-primary tracking-tight">
            ExamGuard
          </div>
          <div className="flex items-center gap-xs relative">
            <button
              className="text-on-surface-variant dark:text-outline hover:opacity-90 transition-opacity"
              onClick={() => setShowHelp(h => !h)}
              title="Help"
            >
              <span className="material-symbols-outlined" data-icon="help_outline">help_outline</span>
            </button>
            {showHelp && (
              <div className="absolute top-full right-0 mt-xs w-60 bg-white border border-outline-variant rounded-xl shadow-lg p-md z-50">
                <p className="font-label-md text-primary mb-xs">Need help?</p>
                <p className="text-body-sm text-on-surface-variant">Contact the exam cell at</p>
                <a href="mailto:support@examguard.in" className="text-primary font-label-md hover:underline">support@examguard.in</a>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow flex items-center justify-center px-sm pt-xl pb-xl mt-md">
        <div className="w-full max-w-[420px] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden">
          {/* Selection Tabs */}
          <div className="flex w-full border-b border-outline-variant">
            <button 
              className={`flex-1 py-md text-label-md font-label-md transition-colors ${role === 'student' ? 'text-primary border-b-2 border-primary-container' : 'text-on-surface-variant hover:text-primary'}`}
              onClick={() => setRole('student')}
            >
              Student
            </button>
            <button 
              className={`flex-1 py-md text-label-md font-label-md transition-colors ${role === 'invigilator' ? 'text-primary border-b-2 border-primary-container' : 'text-on-surface-variant hover:text-primary'}`}
              onClick={() => setRole('invigilator')}
            >
              Invigilator
            </button>
          </div>

          {/* Login Content Area */}
          <div className="p-lg flex flex-col items-center">
            {/* Branding Icon */}
            <div className="mb-md text-primary-container">
              <span className="material-symbols-outlined text-[32px]" data-icon="shield" style={{ fontVariationSettings: '"FILL" 1' }}>shield</span>
            </div>
            
            <h1 className="font-h2 text-h2 text-primary mb-xl">
              {role === 'student' && 'Student Login'}
              {role === 'invigilator' && 'Invigilator Login'}
            </h1>
            
            {error && (
              <div className="bg-[#ffdad6] text-[#93000a] p-sm rounded-lg mb-md text-body-sm w-full text-center">
                {error}
              </div>
            )}
            
            <form className="w-full space-y-md" onSubmit={handleLogin}>
              {/* Email Input */}
              <div className="space-y-xs">
                <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider" htmlFor="email">Email Address</label>
                <div className="relative">
                  <input className="w-full px-sm py-md border border-outline-variant rounded-xl text-body-md focus:ring-2 focus:ring-primary-container focus:border-primary-container outline-none transition-all" id="email" name="email" placeholder="name@university.edu" type="email" required />
                </div>
              </div>
              
            {/* Password Input */}
              <div className="space-y-xs">
                <div className="flex justify-between items-center">
                  <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider" htmlFor="password">Password</label>
                  <button
                    type="button"
                    className="font-label-sm text-label-sm text-primary-container hover:underline"
                    onClick={() => setShowForgot(f => !f)}
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <input
                    className="w-full px-sm py-md border border-outline-variant rounded-xl text-body-md focus:ring-2 focus:ring-primary-container focus:border-primary-container outline-none transition-all pr-xl"
                    id="password" name="password" placeholder="••••••••"
                    type={showPassword ? 'text' : 'password'}
                    required
                  />
                  <button
                    className="absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant"
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                  >
                    <span className="material-symbols-outlined" data-icon={showPassword ? 'visibility_off' : 'visibility'}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Forgot Password Inline Form */}
              {showForgot && (
                <div className="bg-surface-container border border-outline-variant rounded-xl p-md space-y-sm">
                  <p className="font-label-md text-primary">Reset your password</p>
                  {forgotStatus === 'success' ? (
                    <p className="text-body-sm text-emerald-700 bg-emerald-50 p-sm rounded-lg">
                      ✓ If this email is registered, a reset link has been sent. Check your inbox.
                    </p>
                  ) : (
                    <form onSubmit={handleForgotSubmit} className="flex gap-xs">
                      <input
                        type="email"
                        required
                        placeholder="Your registered email"
                        value={forgotEmail}
                        onChange={e => setForgotEmail(e.target.value)}
                        className="flex-1 px-sm py-xs border border-outline-variant rounded-lg text-body-sm focus:ring-2 focus:ring-primary-container outline-none"
                      />
                      <button
                        type="submit"
                        disabled={forgotLoading}
                        className="bg-primary text-on-primary px-md py-xs rounded-lg font-label-md hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
                      >
                        {forgotLoading ? 'Sending...' : 'Send Link'}
                      </button>
                    </form>
                  )}
                  {forgotStatus === 'error' && (
                    <p className="text-body-sm text-error">Something went wrong. Try again.</p>
                  )}
                </div>
              )}
              
              {/* Login Button */}
              <button 
                className="w-full bg-primary-container text-on-primary py-md rounded-xl font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all mt-md disabled:opacity-50" 
                type="submit"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
            
            {/* Footer Link (Only for student) */}
            {role === 'student' && (
              <div className="mt-xl text-center">
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Don't have an account? 
                  <Link className="text-primary-container font-label-md hover:underline ml-base" to="/register">Register</Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer Identity */}
      <footer className="bg-transparent border-t border-outline-variant">
        <div className="flex flex-col md:flex-row justify-center items-center gap-md px-md py-lg w-full max-w-container-max mx-auto">
          <span className="font-body-sm text-body-sm text-on-surface-variant">© 2024 ExamGuard. Secure Identity Verification.</span>
          <div className="flex gap-md">
            <a className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors" href="mailto:support@examguard.in">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
