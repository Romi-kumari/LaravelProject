import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
export default function VerifyEmail() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(45);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { fetchUser } = useAuth();
  const inputRefs = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    }
  }, [timeLeft]);

  const handleChange = (index, e) => {
    const value = e.target.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    // Allow pasting
    if (value.length > 1) {
      const pastedData = value.slice(0, 6).split('');
      for (let i = 0; i < pastedData.length; i++) {
        if (index + i < 6) newOtp[index + i] = pastedData[i];
      }
      setOtp(newOtp);
      // Focus last filled input or next empty
      const nextIndex = Math.min(index + pastedData.length, 5);
      inputRefs.current[nextIndex].focus();
    } else {
      newOtp[index] = value;
      setOtp(newOtp);
      // Move to next input
      if (value !== '' && index < 5) {
        inputRefs.current[index + 1].focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerify = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    const otpCode = otp.join('');

    try {
      const token = localStorage.getItem('auth_token');
      await axios.post('http://localhost:8000/api/verify-email', 
        { otp: otpCode },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      await fetchUser(); // Update the global user state so ProtectedRoute knows they are verified!
      setSuccess('Email verified successfully!');
      setTimeout(() => navigate('/candidate/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setSuccess('');
    
    try {
      const token = localStorage.getItem('auth_token');
      await axios.post('http://localhost:8000/api/resend-otp', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setSuccess('A new OTP has been sent to your email.');
      setTimeLeft(45);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="bg-background min-h-screen flex flex-col items-center font-body-md text-on-background">
      {/* TopAppBar */}
      <header className="bg-surface dark:bg-inverse-surface shadow-sm docked full-width top-0 w-full z-50">
        <div className="flex justify-between items-center w-full px-md py-sm max-w-container-max mx-auto">
          <span className="font-h2 text-h2 font-bold text-primary dark:text-inverse-primary tracking-tight">ExamGuard</span>
          <div className="flex items-center gap-sm">
            <button className="text-on-surface-variant dark:text-outline hover:opacity-90 transition-opacity flex items-center justify-center">
              <span className="material-symbols-outlined" data-icon="help_outline">help_outline</span>
            </button>
          </div>
        </div>
      </header>

      {/* Content Canvas */}
      <main className="flex-grow flex items-center justify-center w-full px-sm py-xl">
        <div className="w-full max-w-container-max">
          {/* Card Container */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] p-lg flex flex-col items-center text-center">
            {/* Icon Header */}
            <div className="mb-md text-primary-container">
              <span className="material-symbols-outlined !text-[48px]" data-icon="mail" style={{ fontVariationSettings: '"FILL" 1' }}>mail</span>
            </div>
            
            {/* Titles */}
            <h1 className="font-h2 text-h2 text-on-surface mb-xs">Verify Your Email</h1>
            <p className="font-body-md text-body-md text-on-surface-variant mb-lg">Enter the 6-digit code sent to your email</p>
            
            {error && (
              <div className="bg-[#ffdad6] text-[#93000a] p-sm rounded-lg mb-md w-full max-w-[360px] text-body-sm text-center">
                {error}
              </div>
            )}
            
            {success && (
              <div className="bg-[#d3e3fd] text-[#041e49] p-sm rounded-lg mb-md w-full max-w-[360px] text-body-sm text-center">
                {success}
              </div>
            )}

            {/* OTP Input Grid */}
            <div className="grid grid-cols-6 gap-xs w-full max-w-[360px] mb-lg">
              {otp.map((digit, index) => (
                <input 
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  className="w-full aspect-square border border-outline-variant rounded-lg text-center font-h2 text-h2 text-primary focus:border-primary-container focus:ring-2 focus:ring-primary-container outline-none transition-all" 
                  maxLength={6} // Allow pasting multiple chars
                  type="text" 
                  inputMode="numeric"
                  value={digit}
                  onChange={(e) => handleChange(index, e)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                />
              ))}
            </div>
            
            {/* Resend Timer */}
            <div className="flex items-center gap-xs mb-lg">
              <span className="material-symbols-outlined text-on-surface-variant !text-[18px]" data-icon="schedule">schedule</span>
              {timeLeft > 0 ? (
                <span className="font-body-sm text-body-sm text-on-surface-variant">Resend OTP in {formatTime(timeLeft)}</span>
              ) : (
                <button 
                  className="font-body-sm text-body-sm text-primary-container hover:underline font-medium"
                  onClick={handleResend}
                >
                  Resend OTP Now
                </button>
              )}
            </div>
            
            {/* Primary Action */}
            <button 
              className="w-full bg-[#1E3A5F] text-white py-sm rounded-lg font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all duration-150 disabled:opacity-50"
              onClick={handleVerify}
              disabled={otp.some(digit => digit === '') || loading}
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-transparent border-t border-outline-variant dark:border-outline w-full mt-auto">
        <div className="flex flex-col md:flex-row justify-center items-center gap-md px-md py-lg w-full max-w-container-max mx-auto">
          <span className="font-body-sm text-body-sm text-on-surface-variant dark:text-outline text-center md:text-left">
            © 2024 ExamGuard. Secure Identity Verification.
          </span>
          <div className="flex gap-md">
            <a className="font-body-sm text-body-sm text-on-surface-variant dark:text-outline hover:text-primary transition-colors" href="#">Privacy Policy</a>
            <a className="font-body-sm text-body-sm text-on-surface-variant dark:text-outline hover:text-primary transition-colors" href="#">Terms of Service</a>
            <a className="font-body-sm text-body-sm text-on-surface-variant dark:text-outline hover:text-primary transition-colors" href="#">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
