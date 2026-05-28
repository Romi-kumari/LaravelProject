import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function HallTickets() {
  const { token } = useAuth();
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Fetch exams
    const fetchExams = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/admin/exams', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setExams(response.data);
        if (response.data.length > 0) {
          setSelectedExamId(response.data[0].id);
        }
      } catch (error) {
        console.error('Failed to fetch exams:', error);
      }
    };
    fetchExams();
  }, [token]);

  useEffect(() => {
    if (!selectedExamId) return;

    const fetchApplications = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`http://localhost:8000/api/admin/applications?exam_id=${selectedExamId}&status=approved`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setApplications(response.data);
      } catch (error) {
        console.error('Failed to fetch applications:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchApplications();
  }, [token, selectedExamId]);

  const handleGenerate = async () => {
    if (!selectedExamId) return;
    try {
      setIsGenerating(true);
      const response = await axios.post(`http://localhost:8000/api/admin/exams/${selectedExamId}/allocate`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data.message);
      setIsGenerateModalOpen(false);
      
      // Refresh applications to see generated hall tickets
      const appResponse = await axios.get(`http://localhost:8000/api/admin/applications?exam_id=${selectedExamId}&status=approved`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplications(appResponse.data);
    } catch (error) {
      console.error('Failed to generate hall tickets:', error);
      alert(error.response?.data?.message || 'Failed to generate hall tickets');
    } finally {
      setIsGenerating(false);
    }
  };

  const approvedCount = applications.length;
  const generatedCount = applications.filter(app => app.hall_ticket).length;
  const pendingCount = approvedCount - generatedCount;

  return (
    <div className="p-lg max-w-[1200px] mx-auto space-y-lg relative">
      {/* Filters */}
      <div className="bg-white p-sm rounded-xl border border-[#c4c6cf]/30 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-sm">
          <label className="text-[#43474e] font-label-md">Select Exam:</label>
          <select 
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="appearance-none bg-[#f6f9ff] border border-[#c4c6cf] rounded-xl px-4 py-2 pr-10 text-body-md focus:ring-2 focus:ring-[#022448] outline-none cursor-pointer"
          >
            {exams.map(exam => (
              <option key={exam.id} value={exam.id}>{exam.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
        <div className="bg-white border border-[#c4c6cf] rounded-xl p-md shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[#43474e] font-label-md">Approved Candidates</p>
            <p className="text-h1 font-h1 text-[#022448]">{approvedCount}</p>
          </div>
          <span className="material-symbols-outlined text-[#022448] text-[40px] opacity-20">group</span>
        </div>
        <div className="bg-white border border-[#c4c6cf] rounded-xl p-md shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[#43474e] font-label-md">Generated</p>
            <p className="text-h1 font-h1 text-[#2E7D32]">{generatedCount}</p>
          </div>
          <span className="material-symbols-outlined text-[#2E7D32] text-[40px] opacity-20">check_circle</span>
        </div>
        <div className="bg-white border border-[#c4c6cf] rounded-xl p-md shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[#43474e] font-label-md">Pending</p>
            <p className="text-h1 font-h1 text-[#D97706]">{pendingCount}</p>
          </div>
          <span className="material-symbols-outlined text-[#D97706] text-[40px] opacity-20">pending</span>
        </div>
      </div>

      {/* Action Row */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-sm">
          <span className="text-[#43474e] font-body-sm">Showing {approvedCount} approved candidates for selected exam</span>
        </div>
        <button 
          onClick={() => setIsGenerateModalOpen(true)}
          disabled={pendingCount === 0}
          className={`px-lg py-sm rounded-lg font-label-md flex items-center gap-sm transition-all shadow-sm ${pendingCount > 0 ? 'bg-[#022448] text-white hover:opacity-90 active:scale-95' : 'bg-[#e3e9f1] text-[#a0a5ab] cursor-not-allowed'}`}
        >
          <span className="material-symbols-outlined">download_for_offline</span>
          Generate Pending Hall Tickets
        </button>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-[#c4c6cf] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#eef4fc] text-[#43474e] font-label-sm border-b border-[#c4c6cf]">
              <tr>
                <th className="px-md py-sm">#</th>
                <th className="px-md py-sm">Candidate</th>
                <th className="px-md py-sm">Ticket No</th>
                <th className="px-md py-sm">Generated On</th>
              </tr>
            </thead>
            <tbody className="font-body-sm divide-y divide-[#c4c6cf]">
              {isLoading ? (
                <tr><td colSpan="4" className="px-md py-md text-center text-[#43474e]">Loading candidates...</td></tr>
              ) : applications.length === 0 ? (
                <tr><td colSpan="4" className="px-md py-md text-center text-[#43474e]">No approved candidates found for this exam.</td></tr>
              ) : (
                applications.map((app, index) => (
                  <tr key={app.id} className="hover:bg-[#eef4fc] transition-colors">
                    <td className="px-md py-md">{index + 1}</td>
                    <td className="px-md py-md">
                      <div className="flex items-center gap-sm">
                        <span className="font-label-md">{app.user.name}</span>
                      </div>
                    </td>
                    <td className="px-md py-md">
                      {app.hall_ticket ? (
                        <span className="font-mono text-[#1e3a5f] font-medium">{app.hall_ticket.roll_number}</span>
                      ) : (
                        <span className="px-xs py-[2px] rounded bg-[#ffdad6] text-[#93000a] text-[11px] font-bold uppercase">Not Issued</span>
                      )}
                    </td>
                    <td className="px-md py-md text-[#43474e]">
                      {app.hall_ticket ? new Date(app.hall_ticket.generated_at).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#022448]/20 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-2xl rounded-xl border border-[#c4c6cf] shadow-2xl p-lg space-y-md animate-slide-up">
            <div className="flex items-center gap-md text-[#D97706]">
              <span className="material-symbols-outlined text-[32px]">warning</span>
              <h3 className="font-h3 text-h3">Confirm Bulk Generation</h3>
            </div>
            <p className="text-[#43474e] font-body-md">
              You are about to generate <strong>{pendingCount} pending hall tickets</strong>. This action will assign centers and generate roll numbers.
            </p>
            <div className="bg-[#eef4fc] p-md rounded-lg text-body-sm text-[#43474e] italic">
              Note: This process may take a few minutes depending on the server load. Generated tickets will be available for download immediately after.
            </div>
            <div className="flex justify-end gap-md pt-md">
              <button 
                onClick={() => setIsGenerateModalOpen(false)}
                disabled={isGenerating}
                className="px-lg py-sm font-label-md text-[#5c5e62] hover:bg-[#e3e9f1] rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-lg py-sm font-label-md bg-[#022448] text-white rounded-lg hover:opacity-90 transition-all shadow-sm disabled:opacity-50"
              >
                {isGenerating ? 'Generating...' : 'Proceed & Generate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
