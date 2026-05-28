import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function Profile() {
  const { user, fetchUser } = useAuth();
  
  const [photo, setPhoto] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const fileInputRef = useRef(null);
  
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  const [aadhaarLoading, setAadhaarLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Initialize state from user context
  useEffect(() => {
    if (user?.profile_photo_path) {
      if (user.profile_photo_path.startsWith('http')) {
        setPhoto(user.profile_photo_path);
      } else {
        setPhoto(`http://localhost:8000${user.profile_photo_path}`);
      }
    }
    if (user?.aadhaar_number) {
      setAadhaarNumber(user.aadhaar_number);
    }
  }, [user]);

  const handlePhotoClick = () => {
    fileInputRef.current.click();
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Local preview
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result);
      reader.readAsDataURL(file);

      // Upload to backend
      const formData = new FormData();
      formData.append('photo', file);

      setPhotoUploading(true);
      setError('');
      setSuccess('');
      try {
        const token = localStorage.getItem('auth_token');
        await axios.post('http://localhost:8000/api/profile/photo', formData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        setSuccess('Profile photo updated successfully.');
        await fetchUser(); // Refresh user state
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to upload photo.');
      } finally {
        setPhotoUploading(false);
      }
    }
  };

  const handleSendOtp = async () => {
    if (aadhaarNumber.length !== 12) {
      setError('Please enter a valid 12-digit Aadhaar number.');
      return;
    }
    setAadhaarLoading(true);
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('auth_token');
      const res = await axios.post('http://localhost:8000/api/profile/aadhaar/send-otp', {
        aadhaar_number: aadhaarNumber
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOtpSent(true);
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.errors?.aadhaar_number?.[0] || 'Failed to send OTP.');
    } finally {
      setAadhaarLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otpValue = otp.join('');
    if (otpValue.length !== 6) return;

    setAadhaarLoading(true);
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('auth_token');
      await axios.post('http://localhost:8000/api/profile/aadhaar/verify', {
        otp: otpValue
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess('Aadhaar verified successfully!');
      setOtpSent(false);
      await fetchUser(); // Refresh user state
    } catch (err) {
      setError(err.response?.data?.errors?.otp?.[0] || 'Invalid OTP.');
    } finally {
      setAadhaarLoading(false);
    }
  };

  const handleOtpChange = (index, e) => {
    const value = e.target.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    if (value.length > 1) {
      // Handle pasting
      const pastedData = value.slice(0, 6).split('');
      for (let i = 0; i < pastedData.length; i++) {
        if (index + i < 6) newOtp[index + i] = pastedData[i];
      }
      setOtp(newOtp);
      const nextIndex = Math.min(index + pastedData.length, 5);
      if (otpRefs.current[nextIndex]) otpRefs.current[nextIndex].focus();
    } else {
      newOtp[index] = value;
      setOtp(newOtp);
      // Move to next input if filled
      if (value !== '' && index < 5 && otpRefs.current[index + 1]) {
        otpRefs.current[index + 1].focus();
      }
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      otpRefs.current[index - 1].focus();
    }
  };

  return (
    <div className="p-lg max-w-screen-xl mx-auto w-full flex flex-col h-full min-h-[calc(100vh-64px)]">
      
      {error && (
        <div className="bg-[#ffdad6] text-[#93000a] p-sm rounded-lg mb-md text-body-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-[#bdf0d4] text-[#006b5c] p-sm rounded-lg mb-md text-body-sm">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg flex-1">
        {/* Left Column: Photo Upload */}
        <section className="lg:col-span-5">
          <div className="bg-white rounded-xl border border-outline-variant p-lg shadow-[0_1px_4px_rgba(0,0,0,0.08)] h-full flex flex-col items-center text-center">
            <h3 className="font-h3 text-h3 text-primary mb-lg self-start">Photo Upload</h3>
            
            <div className="relative w-48 h-48 mb-lg">
              <div className="w-full h-full rounded-full bg-surface-container flex items-center justify-center overflow-hidden border-2 border-dashed border-outline-variant">
                {photo ? (
                  <img src={photo} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-outline-variant text-[80px]" data-icon="person">person</span>
                )}
              </div>
              <div className="absolute inset-0 rounded-full pointer-events-none opacity-40 border border-primary-container">
                <div className="absolute w-4 h-4 border-2 border-primary-container top-0 left-0 -translate-x-1 -translate-y-1 rounded-tl-full border-b-0 border-r-0"></div>
                <div className="absolute w-4 h-4 border-2 border-primary-container top-0 right-0 translate-x-1 -translate-y-1 rounded-tr-full border-b-0 border-l-0"></div>
                <div className="absolute w-4 h-4 border-2 border-primary-container bottom-0 left-0 -translate-x-1 translate-y-1 rounded-bl-full border-t-0 border-r-0"></div>
                <div className="absolute w-4 h-4 border-2 border-primary-container bottom-0 right-0 translate-x-1 translate-y-1 rounded-br-full border-t-0 border-l-0"></div>
              </div>
            </div>
            
            <input 
              type="file" 
              accept="image/png, image/jpeg" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handlePhotoChange} 
            />
            
            <button 
              onClick={handlePhotoClick}
              disabled={photoUploading}
              className="border-2 border-primary-container text-primary-container font-bold px-lg py-sm rounded-lg hover:bg-primary-container/5 transition-colors duration-200 mb-md w-full max-w-xs disabled:opacity-50"
            >
              {photoUploading ? 'Uploading...' : 'Upload Photo'}
            </button>
            
            <div className="text-left w-full bg-surface-container-low p-md rounded-lg border border-outline-variant/30 mt-auto">
              <h4 className="font-label-md text-label-md text-primary mb-xs">Photo Specifications:</h4>
              <ul className="font-body-sm text-body-sm text-on-surface-variant list-disc ml-md space-y-base">
                <li>Passport size color photo with white background.</li>
                <li>Face should cover 80% of the frame.</li>
                <li>No spectacles, hats, or masks allowed.</li>
                <li>File format: JPG/PNG (Max 2MB).</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Right Column: Info & Aadhaar */}
        <section className="lg:col-span-7 flex flex-col gap-lg">
          {/* Personal Information Card */}
          <div className="bg-white rounded-xl border border-outline-variant p-lg shadow-[0_1px_4px_rgba(0,0,0,0.08)] relative">
            <div className="flex justify-between items-center mb-lg">
              <h3 className="font-h3 text-h3 text-primary">Personal Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-lg gap-x-md">
              <div>
                <p className="font-label-sm text-label-sm text-outline mb-xs">Full Name</p>
                <p className="font-body-md text-body-md text-on-surface font-semibold">{user?.name || user?.full_name}</p>
              </div>
              <div>
                <p className="font-label-sm text-label-sm text-outline mb-xs">Email Address</p>
                <p className="font-body-md text-body-md text-on-surface font-semibold">{user?.email}</p>
              </div>
              <div>
                <p className="font-label-sm text-label-sm text-outline mb-xs">Phone Number</p>
                <p className="font-body-md text-body-md text-on-surface font-semibold">{user?.phone}</p>
              </div>
              <div>
                <p className="font-label-sm text-label-sm text-outline mb-xs">Date of Birth</p>
                <p className="font-body-md text-body-md text-on-surface font-semibold">{user?.dob}</p>
              </div>
            </div>
          </div>

          {/* Aadhaar Verification Card */}
          <div className="bg-white rounded-xl border border-outline-variant p-lg shadow-[0_1px_4px_rgba(0,0,0,0.08)] flex-1">
            <div className="flex justify-between items-center mb-lg">
              <h3 className="font-h3 text-h3 text-primary">Aadhaar Verification</h3>
              {user?.aadhaar_verified_at && (
                <span className="bg-[#bdf0d4] text-[#006b5c] px-sm py-xs rounded-full font-label-sm flex items-center gap-xs">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  Verified
                </span>
              )}
            </div>
            
            <div className="flex flex-col gap-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Aadhaar Number</label>
                <div className="flex gap-sm">
                  <input 
                    className="flex-grow bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs font-body-md focus:ring-2 focus:ring-primary-container focus:border-primary-container outline-none" 
                    disabled={!!user?.aadhaar_verified_at || otpSent} 
                    type="text" 
                    maxLength={12}
                    placeholder="Enter 12-digit Aadhaar"
                    value={aadhaarNumber} 
                    onChange={(e) => setAadhaarNumber(e.target.value)}
                  />
                  {!user?.aadhaar_verified_at && (
                    <button 
                      onClick={handleSendOtp}
                      disabled={otpSent || aadhaarLoading}
                      className={`border-2 font-bold px-md py-xs rounded-lg transition-colors whitespace-nowrap ${
                        otpSent || aadhaarLoading
                          ? 'border-outline-variant text-outline-variant cursor-not-allowed' 
                          : 'border-primary-container text-primary-container hover:bg-primary-container/5'
                      }`}
                    >
                      {otpSent ? 'OTP Sent' : (aadhaarLoading ? 'Sending...' : 'Send OTP')}
                    </button>
                  )}
                </div>
                {!user?.aadhaar_verified_at && <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs italic">OTP will be sent to your registered mobile number.</p>}
              </div>

              {/* OTP Section */}
              {otpSent && !user?.aadhaar_verified_at && (
                <div className="pt-md border-t border-outline-variant/30 mt-sm transition-all animate-in fade-in duration-300">
                  <label className="block font-label-md text-label-md text-on-surface mb-md">Enter 6-digit OTP</label>
                  <div className="flex justify-between gap-xs mb-lg max-w-sm">
                    {otp.map((digit, index) => (
                      <input 
                        key={index}
                        ref={(el) => (otpRefs.current[index] = el)}
                        className={`w-12 h-14 text-center border-2 rounded-lg font-h2 text-h2 outline-none focus:ring-2 focus:ring-primary-container ${
                          digit ? 'border-primary-container' : 'border-outline-variant focus:border-primary-container'
                        }`}
                        maxLength={6} 
                        type="text" 
                        inputMode="numeric"
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-md">
                    <button 
                      onClick={handleVerifyOtp}
                      className="bg-primary text-white font-bold px-xl py-sm rounded-lg hover:bg-primary/90 transition-opacity flex-grow lg:flex-none disabled:opacity-50"
                      disabled={otp.some(d => d === '') || aadhaarLoading}
                    >
                      {aadhaarLoading ? 'Verifying...' : 'Verify'}
                    </button>
                    <button 
                      onClick={handleSendOtp}
                      disabled={aadhaarLoading}
                      className="text-primary-container font-label-md text-label-md hover:underline disabled:opacity-50"
                    >
                      Resend OTP
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
