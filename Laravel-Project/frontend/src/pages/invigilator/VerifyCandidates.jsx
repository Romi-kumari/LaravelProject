import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function VerifyCandidates() {
  const { token } = useAuth();
  const [isFlagModalOpen, setIsFlagModalOpen] = useState(false);
  const [isScannerActive, setIsScannerActive] = useState(false);
  const scannerRef = useRef(null);
  const scannerInstanceRef = useRef(null);
  
  const [rollNumber, setRollNumber] = useState('');
  const [candidate, setCandidate] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const [scanStatus, setScanStatus] = useState('idle'); // idle | scanning | success | error
  
  const [flagReason, setFlagReason] = useState('Photo does not match');
  const [flagNotes, setFlagNotes] = useState('');

  // Just flip the flag — useEffect cleanup handles the actual stop
  const startScanner = () => {
    setError('');
    setIsScannerActive(true);
  };

  const stopScanner = () => {
    setIsScannerActive(false); // triggers useEffect cleanup
  };

  // Start camera AFTER the div is visible in the DOM
  useEffect(() => {
    if (!isScannerActive) return;

    let html5Qrcode = null;

    const run = async () => {
      try {
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras || cameras.length === 0) {
          setError('No camera found on this device.');
          setIsScannerActive(false);
          return;
        }

        html5Qrcode = new Html5Qrcode('qr-reader');
        scannerInstanceRef.current = html5Qrcode;

        const cameraId = cameras[cameras.length - 1].id;
        await html5Qrcode.start(
          cameraId,
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            const rollNum = decodedText.split(':')[0].trim();
            setRollNumber(rollNum);
            setScanStatus('success');
            setIsScannerActive(false); // triggers cleanup → stops camera
            verifyRollNumber(rollNum);
          },
          () => {} // per-frame scan errors are normal, ignore
        );
      } catch (err) {
        console.error('Camera error:', err);
        setError('Could not start camera. Please allow camera permission and try again.');
        setIsScannerActive(false);
      }
    };

    run();

    // Cleanup: runs when isScannerActive → false OR component unmounts
    return () => {
      const instance = scannerInstanceRef.current;
      if (instance) {
        scannerInstanceRef.current = null; // clear ref FIRST to prevent double-stop
        instance.stop().catch(() => {}).finally(() => {
          instance.clear().catch(() => {});
        });
      }
    };
  }, [isScannerActive]);

  // Safety cleanup on unmount
  useEffect(() => {
    return () => {
      const instance = scannerInstanceRef.current;
      if (instance) {
        scannerInstanceRef.current = null;
        instance.stop().catch(() => {});
      }
    };
  }, []);

  const verifyRollNumber = async (rn) => {
    const num = rn || rollNumber;
    if (!num?.trim()) return;
    
    try {
      setIsVerifying(true);
      setError('');
      setCandidate(null);
      setAttendance(null);
      
      const response = await axios.get(`http://localhost:8000/api/invigilator/verify/${num.trim()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setCandidate(response.data.hall_ticket);
      setAttendance(response.data.attendance);
    } catch (err) {
      console.error('Verification failed:', err);
      setError(err.response?.data?.message || 'Failed to verify candidate');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerify = async (e) => {
    e?.preventDefault();
    verifyRollNumber(rollNumber);
  };

  const handleMarkAttendance = async (status, remarks = null) => {
    if (!candidate) return;
    
    try {
      const response = await axios.post('http://localhost:8000/api/invigilator/attendance', {
        hall_ticket_id: candidate.id,
        status: status,
        remarks: remarks
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setAttendance(response.data.attendance);
      if (status === 'flagged') setIsFlagModalOpen(false);
      alert(response.data.message);
    } catch (err) {
      console.error('Failed to mark attendance:', err);
      alert(err.response?.data?.message || 'Failed to mark attendance');
    }
  };

  return (
    <div className="p-lg max-w-[1400px] mx-auto">
      <div className="grid grid-cols-12 gap-lg">
        {/* Left Column: Scanner Panel (60%) */}
        <section className="col-span-12 lg:col-span-7 h-full">
          <div className="bg-white border border-[#c4c6cf] rounded-xl p-lg shadow-[0_1px_4px_rgba(0,0,0,0.08)] flex flex-col h-full">
            <div className="mb-md">
              <h2 className="text-h2 font-h2 font-bold text-[#022448]">Scan or Enter QR Code</h2>
              <p className="text-body-md font-body-md text-[#43474e]">Enter the Roll Number from the candidate's hall ticket</p>
            </div>
            
            <form onSubmit={handleVerify} className="mb-md flex gap-sm">
              <input 
                type="text" 
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="Enter Roll Number (e.g. EX1C2-ABCDEF)"
                className="flex-1 px-md py-sm border border-[#c4c6cf] rounded-lg focus:ring-2 focus:ring-[#022448] outline-none"
              />
              <button 
                type="submit"
                disabled={isVerifying || !rollNumber.trim()}
                className="bg-[#022448] text-white px-lg py-sm rounded-lg font-bold hover:opacity-90 disabled:opacity-50"
              >
                {isVerifying ? 'Verifying...' : 'Verify'}
              </button>
            </form>

            {/* Camera Scanner */}
            <div className="rounded-lg overflow-hidden border border-[#c4c6cf] bg-[#1A202C]">
              <div className="flex items-center justify-between px-md py-sm bg-[#1e3a5f]">
                <div className="flex items-center gap-xs text-white/80 text-label-sm">
                  <span className="material-symbols-outlined text-[16px]" data-icon="qr_code_scanner">qr_code_scanner</span>
                  Camera QR Scanner
                </div>
                {!isScannerActive ? (
                  <button
                    onClick={startScanner}
                    className="bg-white/10 hover:bg-white/20 text-white text-label-sm px-sm py-1 rounded-lg transition-colors"
                  >
                    Start Scanner
                  </button>
                ) : (
                  <button
                    onClick={stopScanner}
                    className="bg-red-500/30 hover:bg-red-500/50 text-white text-label-sm px-sm py-1 rounded-lg transition-colors"
                  >
                    Stop
                  </button>
                )}
              </div>

              {/* QR reader div — ALWAYS in DOM, html5-qrcode needs it mounted */}
              <div
                id="qr-reader"
                style={{ display: isScannerActive ? 'block' : 'none' }}
              />

              {/* Placeholder shown when scanner is off */}
              {!isScannerActive && (
                <div className="aspect-video flex flex-col items-center justify-center text-white/50 gap-sm">
                  <span className="material-symbols-outlined text-5xl" data-icon="photo_camera">photo_camera</span>
                  <p className="text-body-sm">Click "Start Scanner" to activate camera</p>
                  {scanStatus === 'success' && (
                    <p className="text-green-400 text-label-sm">✓ QR scanned — roll number auto-filled above</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Column: Verification Display (40%) */}
        <section className="col-span-12 lg:col-span-5 flex flex-col gap-lg">
          {error && (
            <div className="bg-[#ffdad6] text-[#93000a] p-md rounded-xl border border-[#93000a]/30 flex items-center gap-sm">
              <span className="material-symbols-outlined">error</span>
              <p className="font-bold">{error}</p>
            </div>
          )}

          {candidate && (
            <div className={`bg-white border-t-4 rounded-xl p-lg shadow-[0_1px_4px_rgba(0,0,0,0.08)] ${attendance?.status === 'flagged' ? 'border-t-[#ba1a1a] border-[#c4c6cf]' : 'border-t-[#16A34A] border-[#c4c6cf]'}`}>
              <div className={`flex items-center justify-between font-label-md text-label-sm mb-md uppercase tracking-widest ${attendance?.status === 'flagged' ? 'text-[#ba1a1a]' : 'text-[#16A34A]'}`}>
                <div className="flex items-center gap-xs">
                  <span className="material-symbols-outlined text-[16px]">{attendance?.status === 'flagged' ? 'warning' : 'check_circle'}</span>
                  Valid QR Code
                </div>
                {attendance && (
                  <span className="bg-surface-container px-2 py-1 rounded text-primary">Status: {attendance.status}</span>
                )}
              </div>
              
              <div className="flex gap-md mb-lg">
                <div className="w-32 h-32 bg-[#e8eef6] rounded-lg overflow-hidden border border-[#c4c6cf] shrink-0 flex items-center justify-center">
                  {candidate.application.user.profile_photo_path ? (
                    <img 
                      alt="Candidate" 
                      className="w-full h-full object-cover" 
                      src={candidate.application.user.profile_photo_path} 
                    />
                  ) : (
                    <div className="w-full h-full bg-[#022448] text-white flex items-center justify-center font-bold text-3xl">
                      {candidate.application.user.name ? candidate.application.user.name.substring(0, 2).toUpperCase() : 'C'}
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-center overflow-hidden">
                  <h3 className="text-h3 font-h3 font-bold text-[#022448] truncate">{candidate.application.user.name}</h3>
                  <p className="text-body-sm font-body-sm text-[#43474e] truncate">Email: {candidate.application.user.email}</p>
                  <p className="text-body-sm font-body-sm text-[#43474e]">
                    Aadhaar: {candidate.application.user.aadhaar_number ? `XXXX XXXX ${candidate.application.user.aadhaar_number.slice(-4)}` : 'N/A'}
                  </p>
                </div>
              </div>
              
              <div className="space-y-sm bg-[#eef4fc] p-md rounded-lg mb-lg border border-[#c4c6cf]/30">
                <div className="flex justify-between">
                  <span className="text-label-sm font-label-sm text-[#43474e]">Exam:</span>
                  <span className="text-body-sm font-label-md text-[#161c22]">{candidate.application.exam.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-label-sm font-label-sm text-[#43474e]">Center:</span>
                  <span className="text-body-sm font-label-md text-[#161c22] text-right truncate max-w-[200px]">{candidate.center.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-label-sm font-label-sm text-[#43474e]">Ticket No:</span>
                  <span className="text-body-sm font-mono font-bold text-[#022448]">{candidate.roll_number}</span>
                </div>
              </div>
              
              <div className="flex flex-col gap-sm">
                <button 
                  onClick={() => handleMarkAttendance('present')}
                  disabled={attendance?.status === 'present'}
                  className={`w-full py-md rounded-lg font-bold transition-opacity flex items-center justify-center gap-xs ${attendance?.status === 'present' ? 'bg-[#16A34A]/50 text-white cursor-not-allowed' : 'bg-[#16A34A] text-white hover:opacity-90'}`}
                >
                  <span className="material-symbols-outlined">check_circle</span>
                  {attendance?.status === 'present' ? 'Marked Present' : 'Mark Present'}
                </button>
                <button 
                  onClick={() => setIsFlagModalOpen(true)}
                  className="w-full py-md border border-[#ba1a1a] text-[#ba1a1a] rounded-lg font-bold hover:bg-[#ba1a1a]/5 transition-colors flex items-center justify-center gap-xs"
                >
                  <span className="material-symbols-outlined">flag</span>
                  Flag as Suspicious
                </button>
              </div>
            </div>
          )}
          
          {/* Info Card */}
          <div className="bg-[#1e3a5f] text-white/90 p-md rounded-xl flex gap-md items-start">
            <span className="material-symbols-outlined text-[#8aa4cf]">info</span>
            <div>
              <p className="font-label-md text-label-md text-white font-bold">Verification Protocol</p>
              <p className="text-body-sm font-body-sm text-white/70">Ensure the physical hall ticket matches the digital record above before marking the candidate as present.</p>
            </div>
          </div>
        </section>
      </div>

      {/* Overlay: Flag as Suspicious Modal */}
      {isFlagModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-md">
          <div className="bg-white rounded-xl shadow-xl max-w-[480px] w-full overflow-hidden border border-[#c4c6cf]">
            <div className="p-lg border-b border-[#c4c6cf]">
              <div className="flex items-center gap-sm mb-xs">
                <div className="w-10 h-10 rounded-full bg-[#ffdad6] flex items-center justify-center text-[#93000a]">
                  <span className="material-symbols-outlined">warning</span>
                </div>
                <h2 className="text-h3 font-h3 font-bold text-[#022448]">Flag as Suspicious</h2>
              </div>
              <p className="text-body-sm font-body-sm text-[#43474e]">This will alert the admin immediately. Please provide specific details regarding your observation.</p>
            </div>
            
            <div className="p-lg space-y-md">
              <div>
                <label className="block text-label-md font-label-md text-[#161c22] mb-xs">Reason for Flagging</label>
                <select 
                  value={flagReason}
                  onChange={(e) => setFlagReason(e.target.value)}
                  className="w-full p-sm bg-[#eef4fc] border border-[#c4c6cf] rounded-lg text-body-md focus:ring-2 focus:ring-[#022448] outline-none"
                >
                  <option>Photo does not match</option>
                  <option>Invalid/Tampered QR Code</option>
                  <option>Candidate Identity Conflict</option>
                  <option>Other behavior concerns</option>
                </select>
              </div>
              <div>
                <label className="block text-label-md font-label-md text-[#161c22] mb-xs">Additional Notes</label>
                <textarea 
                  value={flagNotes}
                  onChange={(e) => setFlagNotes(e.target.value)}
                  className="w-full p-sm bg-[#eef4fc] border border-[#c4c6cf] rounded-lg text-body-md focus:ring-2 focus:ring-[#022448] outline-none resize-none" 
                  placeholder="Describe the discrepancy in detail..." 
                  rows="3"
                ></textarea>
              </div>
            </div>
            
            <div className="p-lg bg-[#ffffff] flex items-center justify-end gap-sm">
              <button 
                onClick={() => setIsFlagModalOpen(false)}
                className="px-md py-sm border border-[#74777f] text-[#43474e] rounded-lg font-bold hover:bg-[#eef4fc] transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleMarkAttendance('flagged', `${flagReason}: ${flagNotes}`)}
                className="px-md py-sm bg-[#ba1a1a] text-white rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center gap-xs"
              >
                <span className="material-symbols-outlined text-[18px]">report</span>
                Submit Flag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
