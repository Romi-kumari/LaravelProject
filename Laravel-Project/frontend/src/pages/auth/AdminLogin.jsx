import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    data.role = 'admin'; // Hardcode role for admin login

    try {
      const response = await axios.post('http://localhost:8000/api/login', data);
      login(response.data.access_token, response.data.user);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex">
      <main className="flex flex-col md:flex-row w-full min-h-screen">
        {/* Left Half: Branding Section */}
        <section className="w-full md:w-1/2 bg-primary-container flex flex-col items-center justify-center p-lg text-center relative overflow-hidden">
          <div className="relative z-10 flex flex-col items-center">
            {/* Branding Elements */}
            <div className="mb-md">
              <span className="material-symbols-outlined text-[120px] text-on-primary-fixed" data-icon="shield" style={{ fontVariationSettings: '"FILL" 1' }}>shield</span>
            </div>
            <h1 className="font-h1 text-h1 text-on-primary-fixed mb-base">ExamGuard</h1>
            <p className="font-body-sm text-body-sm text-on-primary-container max-w-xs mb-lg">Exam Impersonation Detection System</p>
            <div className="inline-flex items-center px-sm py-base rounded-full border border-on-primary-fixed/30 text-on-primary-fixed font-label-sm uppercase tracking-wider">
              Admin Portal
            </div>
          </div>
          
          {/* Background subtle pattern/image */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <img alt="Security Pattern" className="w-full h-full object-cover grayscale" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA_CBnyO93ULOSvz1sLNh57-Ka2PxYksBCodSLJZ9nBKyrY3Xl1OMZF31c_z-DxX6qZ1t31RYFjk2pT_rKjTVRT73U6eCpGAJhiCSJ0x0ONh0YRsqjo23NHf9gHk7FH-mmjE1jy6KjeUT7PFkZPs3ikn1gZS-RdQ63Aw3MSsX8Jz5PYDhLnG0x2H2gMaos9ApUMMGNbL0o05jnu-qR7WmO3aqR3-vpneNvkYwCD1VY_nYuth1dMfWrXPKeLmQ-VEsosA-UXXKpRmN9l" />
          </div>
        </section>
        
        {/* Right Half: Login Form Section */}
        <section className="w-full md:w-1/2 bg-surface flex items-center justify-center p-lg">
          <div className="w-full max-w-[440px] bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
            {/* Form Header */}
            <div className="mb-lg">
              <h2 className="font-h2 text-h2 text-on-surface mb-xs">Administrator Login</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Restricted access — authorized personnel only</p>
            </div>
            
            {error && (
              <div className="bg-[#ffdad6] text-[#93000a] p-sm rounded-lg mb-md text-body-sm w-full text-center">
                {error}
              </div>
            )}
            
            {/* Form */}
            <form className="space-y-md" onSubmit={handleLogin}>
              {/* Email Input */}
              <div className="space-y-base">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="email">Email Address</label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-sm text-outline" data-icon="mail">mail</span>
                  <input className="w-full pl-[48px] pr-sm py-sm rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 transition-all bg-surface text-on-surface font-body-md outline-none" id="email" name="email" placeholder="admin@examguard.io" type="email" required />
                </div>
              </div>
              
              {/* Password Input */}
              <div className="space-y-base">
                <div className="flex justify-between items-center">
                  <label className="font-label-md text-label-md text-on-surface" htmlFor="password">Password</label>
                </div>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-sm text-outline" data-icon="lock">lock</span>
                  <input className="w-full pl-[48px] pr-[48px] py-sm rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 transition-all bg-surface text-on-surface font-body-md outline-none" id="password" name="password" placeholder="••••••••" type={showPassword ? "text" : "password"} required />
                  <button 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-sm text-outline hover:text-primary-container transition-colors" 
                    type="button"
                  >
                    <span className="material-symbols-outlined" data-icon="visibility">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>
              
              {/* Security Note */}
              <div className="flex items-start gap-xs p-sm bg-surface-container rounded-lg">
                <span className="material-symbols-outlined text-primary-container text-[20px]" data-icon="info">info</span>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
                  Your login attempt will be logged including your IP address for security auditing purposes.
                </p>
              </div>
              
              {/* Login Button */}
              <button 
                className="w-full bg-primary-container text-on-primary py-sm rounded-lg font-label-md text-label-md hover:bg-primary-container/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs mt-lg disabled:opacity-50" 
                type="submit"
                disabled={loading}
              >
                {loading ? 'Authenticating...' : 'Sign In to Portal'}
                {!loading && <span className="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>}
              </button>
            </form>
            
            {/* Footer Links */}
            <div className="mt-md text-center">
              <a className="text-primary-container font-label-sm text-label-sm hover:underline" href="#">Forgot Password?</a>
            </div>
            
            <div className="mt-xl pt-md border-t border-outline-variant flex flex-col items-center gap-base">
              <p className="font-label-sm text-label-sm text-on-surface-variant/60">
                © 2024 ExamGuard Security Solutions
              </p>
              <div className="flex gap-md">
                <a className="font-label-sm text-label-sm text-on-surface-variant/60 hover:text-primary-container" href="#">Privacy Policy</a>
                <a className="font-label-sm text-label-sm text-on-surface-variant/60 hover:text-primary-container" href="#">System Status</a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
