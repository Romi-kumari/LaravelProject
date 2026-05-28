import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function Apply() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [openExams, setOpenExams] = useState([]);
  const [centers, setCenters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [pref1, setPref1] = useState('');
  const [pref2, setPref2] = useState('');
  const [pref3, setPref3] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [examsRes, centersRes] = await Promise.all([
          axios.get('http://localhost:8000/api/candidate/exams/open', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('http://localhost:8000/api/candidate/centers', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setOpenExams(examsRes.data);
        setCenters(centersRes.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleApply = async () => {
    if (!selectedExam) return;
    
    // Construct and validate preferences
    const selectedPrefs = [pref1, pref2, pref3].filter(p => p !== '');
    if (selectedPrefs.length === 0) {
      alert('Please select at least 1 Exam Center preference.');
      return;
    }

    // Check for duplicates
    const uniquePrefs = new Set(selectedPrefs);
    if (uniquePrefs.size !== selectedPrefs.length) {
      alert('Please choose unique exam centers for each preference.');
      return;
    }

    try {
      setIsApplying(true);
      await axios.post('http://localhost:8000/api/candidate/applications', {
        exam_id: selectedExam.id,
        preferences: selectedPrefs
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Application submitted successfully!');
      navigate('/candidate/applications');
    } catch (error) {
      console.error('Failed to apply:', error);
      alert(error.response?.data?.message || 'Failed to submit application. You may have already applied.');
    } finally {
      setIsApplying(false);
    }
  };

  const hasIncompleteProfile = !user?.profile_photo_path || !user?.aadhaar_verified_at;

  if (!isLoading && hasIncompleteProfile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-xl px-sm min-h-[70vh]">
        <div className="w-full max-w-[500px] bg-white border border-outline-variant rounded-2xl shadow-xl p-xl text-center space-y-md animate-in fade-in zoom-in duration-300">
          <div className="w-20 h-20 bg-tertiary-fixed rounded-full flex items-center justify-center mx-auto text-on-tertiary-fixed-variant mb-md">
            <span className="material-symbols-outlined text-[48px]" data-icon="account_box">account_box</span>
          </div>
          <h2 className="font-h2 text-h2 text-primary">Profile Verification Required</h2>
          <p className="text-body-md text-on-surface-variant leading-relaxed">
            To apply for exams, you must complete your candidate profile. Please ensure you have uploaded a valid passport photo and completed your Aadhaar KYC verification.
          </p>
          <div className="pt-md">
            <button
              onClick={() => navigate('/candidate/profile')}
              className="w-full h-12 bg-primary text-on-primary font-bold rounded-lg hover:opacity-90 transition-opacity active:scale-[0.98] flex justify-center items-center gap-xs"
            >
              Complete Profile Now
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center py-xl px-sm">
      <div className="w-full max-w-[800px] space-y-md">
        <h2 className="font-h2 text-h2 text-primary mb-md">Available Exams</h2>
        
        {isLoading ? (
          <p className="text-on-surface-variant">Loading open exams...</p>
        ) : openExams.length === 0 ? (
          <p className="text-on-surface-variant">There are currently no open exams for application.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            {openExams.map(exam => (
              <div key={exam.id} className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] p-md cursor-pointer hover:border-primary transition-colors" onClick={() => setSelectedExam(exam)}>
                <h3 className="font-h3 text-h3 text-on-surface mb-xs">{exam.title}</h3>
                <div className="space-y-xs mb-md">
                  <p className="text-body-sm text-on-surface-variant">
                    <span className="font-semibold text-on-surface">Date:</span> {new Date(exam.exam_date).toLocaleDateString()}
                  </p>
                  <p className="text-body-sm text-on-surface-variant">
                    <span className="font-semibold text-on-surface">Fee:</span> ₹{exam.base_fee}
                  </p>
                  <p className="text-body-sm text-on-surface-variant">
                    <span className="font-semibold text-on-surface">Closes:</span> {new Date(exam.application_end_date).toLocaleDateString()}
                  </p>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedExam(exam); }}
                  className="w-full py-sm bg-primary/10 text-primary font-bold rounded-lg hover:bg-primary/20 transition-colors"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedExam && (
          <>
            <div className="flex items-center justify-center py-xs animate-in fade-in zoom-in duration-300">
              <span className="w-px h-8 bg-outline-variant"></span>
            </div>

            <section className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] p-lg overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-sm">
                <h2 className="font-h2 text-h2 text-primary">{selectedExam.title}</h2>
                <p className="text-body-md text-on-surface-variant">{selectedExam.description}</p>
                
                <div className="grid grid-cols-2 gap-sm pt-sm">
                  <div className="p-sm bg-surface-container rounded-lg">
                    <p className="text-label-sm text-on-surface-variant uppercase">Date</p>
                    <p className="font-body-lg text-on-surface font-semibold">{new Date(selectedExam.exam_date).toLocaleDateString()}</p>
                  </div>
                  <div className="p-sm bg-surface-container rounded-lg">
                    <p className="text-label-sm text-on-surface-variant uppercase">Time</p>
                    <p className="font-body-lg text-on-surface font-semibold">{new Date(selectedExam.exam_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                  </div>
                </div>

                <div className="flex items-center gap-xs text-on-tertiary-fixed-variant bg-tertiary-fixed/30 px-sm py-xs rounded-lg mt-sm">
                  <span className="material-symbols-outlined text-[18px]" data-icon="event_busy">event_busy</span>
                  <span className="text-body-sm font-semibold">Registration closes: {new Date(selectedExam.application_end_date).toLocaleDateString()}</span>
                </div>

                <hr className="border-outline-variant my-md" />

                <div className="space-y-sm">
                  <h3 className="font-h3 text-h3 text-on-surface">Select Center Preferences</h3>
                  <p className="text-body-sm text-on-surface-variant">Please choose up to 3 preferred exam centers in order of preference.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-sm">
                    <div>
                      <label className="block text-label-sm text-on-surface-variant uppercase mb-xs">Preference 1 *</label>
                      <select required value={pref1} onChange={(e) => setPref1(e.target.value)} className="w-full border border-outline-variant rounded-lg px-sm py-xs bg-surface-container-lowest focus:ring-2 focus:ring-primary outline-none">
                        <option value="">Select Center</option>
                        {centers.map(center => (
                          <option key={center.id} value={center.id}>{center.name} ({center.code})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-label-sm text-on-surface-variant uppercase mb-xs">Preference 2 (Optional)</label>
                      <select value={pref2} onChange={(e) => setPref2(e.target.value)} className="w-full border border-outline-variant rounded-lg px-sm py-xs bg-surface-container-lowest focus:ring-2 focus:ring-primary outline-none">
                        <option value="">Select Center</option>
                        {centers.map(center => (
                          <option key={center.id} value={center.id}>{center.name} ({center.code})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-label-sm text-on-surface-variant uppercase mb-xs">Preference 3 (Optional)</label>
                      <select value={pref3} onChange={(e) => setPref3(e.target.value)} className="w-full border border-outline-variant rounded-lg px-sm py-xs bg-surface-container-lowest focus:ring-2 focus:ring-primary outline-none">
                        <option value="">Select Center</option>
                        {centers.map(center => (
                          <option key={center.id} value={center.id}>{center.name} ({center.code})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <hr className="border-outline-variant my-md" />

                <div className="pt-sm space-y-sm">
                  <button 
                    onClick={handleApply}
                    disabled={isApplying}
                    className="w-full h-12 bg-primary text-on-primary font-bold rounded-lg hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-70 flex justify-center items-center"
                  >
                    {isApplying ? 'Submitting...' : 'Submit Application'}
                  </button>
                  <div className="text-center">
                    <button onClick={() => setSelectedExam(null)} className="text-body-sm text-on-surface-variant hover:text-primary transition-colors underline decoration-outline-variant underline-offset-4">Cancel</button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
