import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function Registrations() {
  const { token } = useAuth();
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isRejectionModalOpen, setIsRejectionModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [centers, setCenters] = useState({});

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const [appRes, centerRes] = await Promise.all([
        axios.get(`http://localhost:8000/api/admin/applications?status=${filter}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:8000/api/candidate/centers', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setApplications(appRes.data);
      // Convert center array to lookup map { id: name }
      const centerMap = {};
      centerRes.data.forEach(c => { centerMap[c.id] = c.name; });
      setCenters(centerMap);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [token, filter]);

  const handleStatusUpdate = async (id, status, remarks = '') => {
    try {
      const payload = { status };
      if (status === 'rejected' && remarks) {
        payload.admin_remarks = remarks;
      }
      await axios.patch(`http://localhost:8000/api/admin/applications/${id}/status`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchApplications();
      
      if (status === 'rejected') {
        setIsRejectionModalOpen(false);
        setRejectionReason('');
      }
      setSelectedCandidate(null);
    } catch (error) {
      console.error(`Failed to mark application as ${status}:`, error);
      alert('Failed to update status.');
    }
  };

  return (
    <div className="p-md max-w-7xl mx-auto space-y-md relative">
      {/* Filters & Actions */}
      <div className="flex flex-col gap-sm md:flex-row md:items-center md:justify-between bg-white p-sm rounded-xl border border-[#c4c6cf]/30 shadow-sm">
        <div className="flex gap-md border-b border-[#c4c6cf]/30">
          {['all', 'pending', 'approved', 'rejected'].map(status => (
            <button 
              key={status}
              onClick={() => setFilter(status)}
              className={`pb-sm px-xs font-label-md capitalize transition-colors ${filter === status ? 'text-[#022448] border-b-2 border-[#022448]' : 'text-[#43474e] hover:text-[#022448]'}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-[#c4c6cf]/30 shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#eef4fc] border-b border-[#c4c6cf]/30">
                <th className="px-md py-4 font-label-md text-[#43474e]">#</th>
                <th className="px-md py-4 font-label-md text-[#43474e]">Candidate</th>
                <th className="px-md py-4 font-label-md text-[#43474e]">Exam</th>
                <th className="px-md py-4 font-label-md text-[#43474e]">Applied On</th>
                <th className="px-md py-4 font-label-md text-[#43474e]">Status</th>
                <th className="px-md py-4 font-label-md text-[#43474e] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c4c6cf]/20">
              {isLoading ? (
                <tr><td colSpan="6" className="px-md py-4 text-center text-body-sm text-[#43474e]">Loading applications...</td></tr>
              ) : applications.length === 0 ? (
                <tr><td colSpan="6" className="px-md py-4 text-center text-body-sm text-[#43474e]">No applications found.</td></tr>
              ) : (
                applications.map((app, index) => (
                  <tr key={app.id} className="hover:bg-[#f6f9ff] transition-colors group">
                    <td className="px-md py-4 text-body-sm">{index + 1}</td>
                    <td className="px-md py-4 cursor-pointer" onClick={() => setSelectedCandidate(app)}>
                      <div className="flex flex-col">
                        <span className="font-label-md text-[#022448]">{app.user.name}</span>
                        <span className="text-body-sm text-[#43474e]">{app.user.email}</span>
                      </div>
                    </td>
                    <td className="px-md py-4 text-body-sm">{app.exam.title}</td>
                    <td className="px-md py-4 text-body-sm">{new Date(app.created_at).toLocaleDateString()}</td>
                    <td className="px-md py-4">
                      {app.status === 'pending' && <span className="inline-flex items-center px-xs py-0.5 rounded-full bg-[#ffddb2] text-[#60410c] text-label-sm">Pending</span>}
                      {app.status === 'approved' && <span className="inline-flex items-center px-xs py-0.5 rounded-full bg-[#d5e3ff] text-[#2d486d] text-label-sm">Approved</span>}
                      {app.status === 'rejected' && <span className="inline-flex items-center px-xs py-0.5 rounded-full bg-[#ffdad6] text-[#93000a] text-label-sm">Rejected</span>}
                    </td>
                    <td className="px-md py-4 text-right">
                      {app.status === 'pending' ? (
                        <div className="flex justify-end gap-xs md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleStatusUpdate(app.id, 'approved')} className="px-sm py-1 bg-[#022448] text-white rounded text-label-sm hover:bg-opacity-90">Approve</button>
                          <button onClick={() => { setSelectedCandidate(app); setIsRejectionModalOpen(true); }} className="px-sm py-1 border border-[#ba1a1a] text-[#ba1a1a] rounded text-label-sm hover:bg-[#ffdad6]">Reject</button>
                        </div>
                      ) : (
                        <button onClick={() => setSelectedCandidate(app)} className="text-[#022448] font-label-sm hover:underline">View</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Candidate Detail Drawer */}
      {selectedCandidate && (
        <div className="fixed inset-0 bg-[#161c22]/40 backdrop-blur-sm z-[60] flex justify-end animate-fade-in">
          <div className="w-[420px] bg-white h-full shadow-2xl flex flex-col border-l border-[#c4c6cf] animate-slide-in">
            <div className="p-md flex justify-between items-center border-b border-[#c4c6cf]">
              <h3 className="font-h3 text-h3 text-[#022448]">Candidate Profile</h3>
              <button onClick={() => setSelectedCandidate(null)} className="p-xs hover:bg-[#e8eef6] rounded-full transition-colors"><span className="material-symbols-outlined" data-icon="close">close</span></button>
            </div>
            <div className="flex-1 overflow-y-auto p-md space-y-lg">
              {/* Basic Info */}
              <div className="flex flex-col items-center gap-md">
                <div className="text-center">
                  <h2 className="font-h2 text-h2 text-[#022448]">{selectedCandidate.user.name}</h2>
                  <span className="text-body-md text-[#43474e]">{selectedCandidate.user.email}</span>
                  {selectedCandidate.user.phone && (
                    <p className="text-body-sm text-[#74777f] mt-xs">{selectedCandidate.user.phone}</p>
                  )}
                </div>
              </div>
              
              {/* Detailed Info */}
              <div className="space-y-md">
                <div className="grid grid-cols-2 gap-md">
                  <div>
                    <span className="text-label-sm text-[#43474e] block uppercase tracking-wide">Exam</span>
                    <span className="font-body-md text-[#161c22]">{selectedCandidate.exam.title}</span>
                  </div>
                  <div>
                    <span className="text-label-sm text-[#43474e] block uppercase tracking-wide">Date Applied</span>
                    <span className="font-body-md text-[#161c22]">{new Date(selectedCandidate.created_at).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-label-sm text-[#43474e] block uppercase tracking-wide">Status</span>
                    <span className="font-body-md text-[#161c22] capitalize">{selectedCandidate.status}</span>
                  </div>
                  {selectedCandidate.user.dob && (
                    <div>
                      <span className="text-label-sm text-[#43474e] block uppercase tracking-wide">Date of Birth</span>
                      <span className="font-body-md text-[#161c22]">{selectedCandidate.user.dob}</span>
                    </div>
                  )}
                </div>

                {/* Center Preferences */}
                {selectedCandidate.preferences && selectedCandidate.preferences.length > 0 && (
                  <div>
                    <span className="text-label-sm text-[#43474e] block uppercase tracking-wide mb-xs">Center Preferences</span>
                    <ol className="space-y-xs">
                      {selectedCandidate.preferences.map((centerId, i) => (
                        <li key={i} className="flex items-center gap-xs">
                          <span className="w-5 h-5 rounded-full bg-[#022448] text-white text-[10px] flex items-center justify-center flex-shrink-0">{i + 1}</span>
                          <span className="text-body-sm text-[#161c22]">{centers[centerId] || `Center #${centerId}`}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Rejection Reason */}
                {selectedCandidate.status === 'rejected' && selectedCandidate.admin_remarks && (
                  <div className="p-sm bg-[#ffdad6]/30 border border-[#ffdad6] rounded-lg">
                    <span className="text-label-sm text-[#93000a] block uppercase tracking-wide mb-xs">Rejection Reason</span>
                    <p className="text-body-sm text-[#161c22]">{selectedCandidate.admin_remarks}</p>
                  </div>
                )}
              </div>
            </div>
            
            {selectedCandidate.status === 'pending' && (
              <div className="p-md bg-[#e8eef6] border-t border-[#c4c6cf] space-y-sm">
                <div className="flex gap-sm">
                  <button onClick={() => handleStatusUpdate(selectedCandidate.id, 'approved')} className="flex-1 py-3 bg-[#022448] text-white rounded-lg font-label-md shadow-sm hover:opacity-90 transition-opacity">
                    Approve Candidate
                  </button>
                  <button onClick={() => { setIsRejectionModalOpen(true); }} className="px-md py-3 border border-[#ba1a1a] text-[#ba1a1a] rounded-lg font-label-md hover:bg-[#ffdad6] transition-colors">
                    Reject
                  </button>
                </div>
                <p className="text-center text-label-sm text-[#43474e]">Decisions are logged and permanent.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {isRejectionModalOpen && selectedCandidate && (
        <div className="fixed inset-0 bg-[#161c22]/60 backdrop-blur-md z-[100] flex items-center justify-center p-md animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-[#c4c6cf] animate-slide-up">
            <div className="p-md bg-[#ffdad6] text-[#93000a] flex items-center gap-sm">
              <span className="material-symbols-outlined" data-icon="report">report</span>
              <h3 className="font-h3 text-h3">Reject Application</h3>
            </div>
            <div className="p-md space-y-md">
              <p className="text-body-md text-[#43474e]">You are rejecting the application for <strong>{selectedCandidate.user.name}</strong> ({selectedCandidate.exam.title}).</p>
              <div>
                <label className="block text-label-md text-[#022448] mb-xs">Reason for Rejection <span className="text-[#ba1a1a]">*</span></label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows="4"
                  placeholder="Please provide a clear reason for rejection (e.g., incomplete documents, eligibility mismatch)..."
                  className="w-full border border-[#c4c6cf] rounded-lg px-sm py-xs focus:ring-2 focus:ring-[#ba1a1a] outline-none resize-none text-body-sm"
                />
              </div>
            </div>
            <div className="p-md flex gap-sm justify-end border-t border-[#c4c6cf]">
              <button onClick={() => { setIsRejectionModalOpen(false); setRejectionReason(''); }} className="px-md py-2 font-label-md text-[#43474e] hover:bg-[#f6f9ff] rounded-lg transition-colors">Cancel</button>
              <button
                onClick={() => {
                  if (!rejectionReason.trim()) {
                    alert('Please provide a reason for rejection.');
                    return;
                  }
                  handleStatusUpdate(selectedCandidate.id, 'rejected', rejectionReason.trim());
                }}
                className="px-md py-2 font-label-md bg-[#ba1a1a] text-white rounded-lg shadow-sm hover:opacity-90 transition-opacity"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
