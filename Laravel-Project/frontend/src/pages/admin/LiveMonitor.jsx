import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function LiveMonitor() {
  const { token } = useAuth();
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [stats, setStats] = useState({ total: 0, present: 0, pending: 0, flagged: 0, absent: 0 });
  const [recent, setRecent] = useState([]);
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [resolutionStatus, setResolutionStatus] = useState(null);
  const [flaggedAlerts, setFlaggedAlerts] = useState([]);

  // Fetch Exams
  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/admin/exams', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setExams(response.data);
        if (response.data.length > 0) {
          setSelectedExam(response.data[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch exams:', err);
      }
    };
    fetchExams();
  }, [token]);

  // Fetch Stats Polling
  useEffect(() => {
    const fetchStats = async () => {
      if (!selectedExam) return;
      try {
        const response = await axios.get(`http://localhost:8000/api/admin/live-stats?exam_id=${selectedExam}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(response.data.stats);
        setRecent(response.data.recent);
        setFlaggedAlerts(response.data.flagged_alerts || []);
      } catch (err) {
        console.error('Failed to fetch live stats:', err);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, [selectedExam, token]);

  const progressPercentage = stats.total > 0 ? ((stats.present + stats.absent + stats.flagged) / stats.total) * 100 : 0;

  const openResolveModal = (alert) => {
    setSelectedAlert(alert);
    setResolutionStatus(null);
    setIsResolveModalOpen(true);
  };

  const handleResolve = async () => {
    if (!selectedAlert || !resolutionStatus) return;
    if (!window.confirm(`Are you sure you want to resolve this alert and mark the candidate as ${resolutionStatus}?`)) return;
    try {
      await axios.post('http://localhost:8000/api/invigilator/attendance', { // reusing this endpoint as admin
        hall_ticket_id: selectedAlert.hall_ticket_id,
        status: resolutionStatus,
        remarks: 'Resolved by Admin'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsResolveModalOpen(false);
      setSelectedAlert(null);
      setResolutionStatus(null);
      // Stats will auto-refresh
    } catch (err) {
      console.error('Failed to resolve alert:', err);
      alert('Failed to resolve alert');
    }
  };

  return (
    <div className="p-md lg:p-lg space-y-md max-w-7xl mx-auto w-full relative">
      {/* Header Selector Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-md mb-md">
        <div className="relative">
          <select 
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            className="bg-[#eef4fc] border border-[#c4c6cf] rounded-lg px-md py-sm text-body-sm focus:ring-2 focus:ring-[#022448] outline-none appearance-none pr-xl min-w-[280px]"
          >
            {exams.map(exam => (
              <option key={exam.id} value={exam.id}>{exam.title}</option>
            ))}
          </select>
          <span className="material-symbols-outlined absolute right-sm top-1/2 -translate-y-1/2 pointer-events-none text-[#5c5e62]" data-icon="expand_more">expand_more</span>
        </div>
        <div className="flex items-center gap-xs text-body-sm text-[#43474e]">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span>Auto-refreshing (5s)</span>
        </div>
      </div>

      {/* Overall Progress Card */}
      <section className="bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)] rounded-xl border border-[#c4c6cf] p-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-md mb-lg">
          <div>
            <h3 className="text-label-md text-[#43474e] uppercase tracking-wider mb-xs">Verification Progress</h3>
            <div className="flex items-baseline gap-xs">
              <span className="font-h1 text-h1 text-[#022448]">{stats.present + stats.absent + stats.flagged}</span>
              <span className="text-body-lg text-[#43474e]">/ {stats.total} Candidates</span>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-xl">
            <div className="text-center">
              <p className="text-label-sm text-[#43474e]">Present</p>
              <p className="text-h3 font-bold text-[#022448]">{stats.present}</p>
            </div>
            <div className="text-center">
              <p className="text-label-sm text-[#43474e]">Absent</p>
              <p className="text-h3 font-bold text-[#022448]">{stats.absent}</p>
            </div>
            <div className="text-center">
              <p className="text-label-sm text-[#43474e]">Flagged</p>
              <p className="text-h3 font-bold text-[#ba1a1a]">{stats.flagged}</p>
            </div>
            <div className="text-center">
              <p className="text-label-sm text-[#43474e]">Pending</p>
              <p className="text-h3 font-bold text-[#5c5e62]">{stats.pending}</p>
            </div>
          </div>
        </div>
        <div className="w-full bg-[#e8eef6] rounded-full h-3">
          <div className="bg-green-600 h-3 rounded-full transition-all duration-1000" style={{ width: `${progressPercentage}%` }}></div>
        </div>
      </section>

      {/* Recent Check-Ins Grid */}
      <section className="bg-white shadow-sm rounded-xl border border-[#c4c6cf] p-md">
        <h4 className="font-h3 text-h3 text-[#022448] mb-md">Recent Verifications</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
          {recent.map(record => (
            <div key={record.id} className={`p-md border rounded-lg ${record.status === 'flagged' ? 'bg-[#ffdad6]/20 border-[#ba1a1a]/30' : 'bg-[#f6f9ff] border-[#c4c6cf]/50'}`}>
              <div className="flex justify-between items-start mb-sm">
                <div>
                  <h5 className="font-bold text-[#022448]">{record.hall_ticket.application.user.name}</h5>
                  <p className="text-[12px] text-[#43474e]">{record.hall_ticket.roll_number}</p>
                </div>
                {record.status === 'present' && <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Present</span>}
                {record.status === 'flagged' && <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Flagged</span>}
                {record.status === 'absent' && <span className="bg-gray-100 text-gray-800 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Absent</span>}
              </div>
              <div className="text-[11px] text-[#5c5e62]">
                <p>Center: {record.hall_ticket.center.name}</p>
                <p>Time: {new Date(record.check_in_time).toLocaleTimeString()}</p>
                {record.status === 'flagged' && (
                  <p className="text-[#ba1a1a] mt-1 font-semibold truncate">Reason: {record.remarks}</p>
                )}
              </div>
            </div>
          ))}
          {recent.length === 0 && (
            <p className="text-body-sm text-[#43474e] col-span-full">No recent verifications.</p>
          )}
        </div>
      </section>

      {/* Flagged Alerts Panel */}
      {flaggedAlerts.length > 0 && (
        <section className="bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)] rounded-xl border border-[#c4c6cf] overflow-hidden">
          <div className="px-md py-sm bg-[#ffdad6]/20 border-b border-[#c4c6cf] flex items-center justify-between">
            <div className="flex items-center gap-sm">
              <h3 className="font-h3 text-[#022448]">Active Flagged Alerts</h3>
              <span className="px-2 py-0.5 bg-[#ba1a1a] text-white text-label-sm rounded-full">{flaggedAlerts.length}</span>
            </div>
          </div>
          <div className="divide-y divide-[#c4c6cf]">
            {flaggedAlerts.map(alert => (
              <div key={alert.id} className="p-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-md hover:bg-[#f6f9ff] transition-colors">
                <div className="flex gap-md items-center">
                  <div className="w-12 h-12 rounded-lg bg-[#f6f9ff] flex items-center justify-center text-[#ba1a1a] border border-[#ba1a1a]/20">
                    <span className="material-symbols-outlined" data-icon="warning">warning</span>
                  </div>
                  <div>
                    <h5 className="font-bold text-[#022448]">Candidate {alert.hall_ticket.roll_number} - {alert.hall_ticket.application.user.name}</h5>
                    <p className="text-body-sm text-[#43474e]">{alert.hall_ticket.center.name} • {alert.remarks}</p>
                  </div>
                </div>
                <button onClick={() => openResolveModal(alert)} className="bg-[#022448] text-white px-md py-xs rounded-lg text-label-md hover:bg-opacity-90 transition-opacity whitespace-nowrap">Resolve Alert</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Resolve Flag Modal */}
      {isResolveModalOpen && selectedAlert && (
        <div className="fixed inset-0 z-[100] bg-[#022448]/40 backdrop-blur-sm flex items-center justify-center p-md animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-[#c4c6cf] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-slide-up">
            <div className="px-lg py-md border-b border-[#c4c6cf] flex justify-between items-center flex-shrink-0">
              <h2 className="font-h2 text-h2 text-[#022448]">Resolve Flag</h2>
              <button onClick={() => {setIsResolveModalOpen(false); setSelectedAlert(null);}} className="text-[#43474e] hover:text-[#022448] transition-colors">
                <span className="material-symbols-outlined" data-icon="close">close</span>
              </button>
            </div>
            <div className="p-lg overflow-y-auto space-y-lg">
              <div className="grid grid-cols-2 gap-md">
                <div className="space-y-sm">
                  <div>
                    <p className="text-label-sm text-[#43474e]">Candidate Name</p>
                    <p className="text-body-md font-bold text-[#022448]">{selectedAlert.hall_ticket.application.user.name}</p>
                  </div>
                  <div>
                    <p className="text-label-sm text-[#43474e]">Roll Number</p>
                    <p className="text-body-md text-[#022448]">{selectedAlert.hall_ticket.roll_number}</p>
                  </div>
                  <div>
                    <p className="text-label-sm text-[#43474e]">Center</p>
                    <p className="text-body-md text-[#022448]">{selectedAlert.hall_ticket.center.name}</p>
                  </div>
                </div>
              </div>
              
              <div className="p-md bg-[#ffdad6]/20 border border-[#ba1a1a]/30 rounded-lg">
                <h4 className="font-bold text-[#ba1a1a] mb-xs flex items-center gap-xs">
                  <span className="material-symbols-outlined text-sm" data-icon="warning">warning</span>
                  Flag Details
                </h4>
                <p className="text-body-sm text-[#43474e] leading-relaxed">
                  {selectedAlert.remarks}
                </p>
                <p className="text-[12px] text-secondary mt-2">Flagged by: {selectedAlert.invigilator.name}</p>
              </div>
              
              <div className="space-y-md">
                <p className="text-label-md text-[#022448]">Action Required</p>
                <div className="space-y-sm">
                  <label className="flex items-center gap-md p-md border border-[#c4c6cf] rounded-lg cursor-pointer hover:bg-[#f6f9ff] transition-colors">
                    <input className="w-5 h-5 text-[#022448] focus:ring-[#022448] border-outline" name="resolution" type="radio" checked={resolutionStatus === 'present'} onChange={() => setResolutionStatus('present')} />
                    <div>
                      <p className="font-bold text-[#022448]">Clear Flag & Mark Present</p>
                      <p className="text-body-sm text-[#43474e]">Identity verified; allow candidate to proceed.</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-md p-md border border-[#ba1a1a]/30 rounded-lg cursor-pointer hover:bg-[#ffdad6]/20 transition-colors">
                    <input className="w-5 h-5 text-[#ba1a1a] focus:ring-[#ba1a1a] border-outline" name="resolution" type="radio" checked={resolutionStatus === 'absent'} onChange={() => setResolutionStatus('absent')} />
                    <div>
                      <p className="font-bold text-[#ba1a1a]">Confirm Impersonation (Mark Absent)</p>
                      <p className="text-body-sm text-[#43474e]">Identity does not match. Terminate candidate session.</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>
            <div className="px-lg py-md border-t border-[#c4c6cf] flex justify-end gap-md bg-[#e8eef6] flex-shrink-0">
              <button onClick={() => {setIsResolveModalOpen(false); setSelectedAlert(null); setResolutionStatus(null);}} className="px-lg py-xs text-[#5c5e62] font-bold hover:bg-[#c4c6cf]/20 rounded-lg transition-colors">Cancel</button>
              <button 
                onClick={handleResolve} 
                disabled={!resolutionStatus} 
                className="px-lg py-xs bg-[#022448] text-white font-bold rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Resolution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
