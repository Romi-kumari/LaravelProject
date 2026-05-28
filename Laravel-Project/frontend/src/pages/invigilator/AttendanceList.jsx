import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function AttendanceList() {
  const { token } = useAuth();
  const [expandedRowId, setExpandedRowId] = useState(null);
  const [attendances, setAttendances] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchAttendances();
  }, [token]);

  const fetchAttendances = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('http://localhost:8000/api/invigilator/attendance', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAttendances(response.data);
    } catch (err) {
      console.error('Failed to fetch attendances:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRow = (id) => {
    setExpandedRowId(expandedRowId === id ? null : id);
  };

  const filteredAttendances = attendances.filter(ticket => 
    ticket.application.user.name.toLowerCase().includes(search.toLowerCase()) || 
    ticket.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  const total = attendances.length;
  const present = attendances.filter(t => t.attendance?.status === 'present').length;
  const flagged = attendances.filter(t => t.attendance?.status === 'flagged').length;
  const pending = total - present - flagged;

  return (
    <div className="max-w-[1000px] mx-auto space-y-lg pb-xl">
      {/* Top Stats Section */}
      <section className="flex flex-wrap gap-sm">
        <div className="bg-[#eef4fc] px-md py-xs rounded-full flex items-center gap-xs border border-[#c4c6cf]/30">
          <span className="text-label-md font-label-md text-[#43474e]">Total:</span>
          <span className="text-label-md font-bold text-[#161c22]">{total}</span>
        </div>
        <div className="bg-emerald-50 px-md py-xs rounded-full flex items-center gap-xs border border-emerald-200">
          <span className="text-label-md font-label-md text-emerald-700">Present:</span>
          <span className="text-label-md font-bold text-emerald-800">{present}</span>
        </div>
        <div className="bg-amber-50 px-md py-xs rounded-full flex items-center gap-xs border border-amber-200">
          <span className="text-label-md font-label-md text-amber-700">Pending:</span>
          <span className="text-label-md font-bold text-amber-800">{pending}</span>
        </div>
        <div className="bg-red-50 px-md py-xs rounded-full flex items-center gap-xs border border-red-200">
          <span className="text-label-md font-label-md text-red-700">Flagged:</span>
          <span className="text-label-md font-bold text-red-800">{flagged}</span>
        </div>
      </section>

      {/* Search Bar */}
      <section className="relative">
        <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-[#74777f]" data-icon="search">search</span>
        <input 
          className="w-full pl-[48px] pr-md py-sm bg-white border border-[#c4c6cf] rounded-lg focus:ring-2 focus:ring-[#022448] focus:border-[#022448] outline-none transition-all placeholder:text-[#74777f]/60" 
          placeholder="Search candidate by name or roll number..." 
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      {/* Attendance Table Card */}
      <section className="bg-white rounded-lg border border-[#c4c6cf] shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F8FAFC] border-b border-[#c4c6cf]">
              <tr>
                <th className="px-md py-sm font-label-md text-label-md text-[#43474e]">Roll Number</th>
                <th className="px-md py-sm font-label-md text-label-md text-[#43474e]">Candidate Name</th>
                <th className="px-md py-sm font-label-md text-label-md text-[#43474e]">Aadhaar (last 4)</th>
                <th className="px-md py-sm font-label-md text-label-md text-[#43474e]">Status</th>
                <th className="px-md py-sm font-label-md text-label-md text-[#43474e]">Verified At</th>
                <th className="px-md py-sm font-label-md text-label-md text-[#43474e] text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c4c6cf]">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="text-center py-md text-secondary">Loading...</td>
                </tr>
              ) : filteredAttendances.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-md text-secondary">No records found.</td>
                </tr>
              ) : (
                filteredAttendances.map((ticket) => {
                  const aadhaar = ticket.application.user.aadhaar_number;
                  const status = ticket.attendance?.status || 'pending';
                  const time = ticket.attendance ? new Date(ticket.attendance.check_in_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '—';
                  const isFlagged = status === 'flagged';

                  return (
                    <React.Fragment key={ticket.id}>
                      <tr className={`${expandedRowId === ticket.id && isFlagged ? 'bg-red-50/30' : 'hover:bg-[#eef4fc]/50 transition-colors'}`}>
                        <td className="px-md py-md font-mono text-body-sm text-[#43474e]">{ticket.roll_number}</td>
                        <td className="px-md py-md font-bold text-[#161c22]">{ticket.application.user.name}</td>
                        <td className="px-md py-md font-mono text-body-sm">{aadhaar ? aadhaar.slice(-4) : 'N/A'}</td>
                        <td className="px-md py-md">
                          {status === 'present' && <span className="inline-flex items-center px-xs py-[2px] rounded bg-emerald-100 text-emerald-800 text-label-sm font-bold uppercase tracking-wider">Present</span>}
                          {status === 'pending' && <span className="inline-flex items-center px-xs py-[2px] rounded bg-amber-100 text-amber-800 text-label-sm font-bold uppercase tracking-wider">Pending</span>}
                          {status === 'flagged' && <span className="inline-flex items-center px-xs py-[2px] rounded bg-red-100 text-red-800 text-label-sm font-bold uppercase tracking-wider">Flagged</span>}
                        </td>
                        <td className="px-md py-md text-body-sm text-[#43474e]">{time}</td>
                        <td className="px-md py-md text-right">
                          {isFlagged ? (
                            <button onClick={() => toggleRow(ticket.id)} className="text-[#022448] font-label-md hover:underline font-bold">
                              {expandedRowId === ticket.id ? 'Hide' : 'View'}
                            </button>
                          ) : (
                            <span className="text-[#74777f]">—</span>
                          )}
                        </td>
                      </tr>
                      {expandedRowId === ticket.id && isFlagged && (
                        <tr>
                          <td className="px-md pb-md bg-red-50/30" colSpan="6">
                            <div className="bg-[#FEF2F2] border-l-4 border-[#ba1a1a] p-md rounded shadow-sm">
                              <div className="flex justify-between items-start mb-xs">
                                <div className="flex items-center gap-xs text-red-800">
                                  <span className="material-symbols-outlined text-[18px]" data-icon="report">report</span>
                                  <span className="font-bold text-label-md">Reason: {ticket.attendance.remarks?.split(':')[0] || 'Suspicious Activity'}</span>
                                </div>
                                <span className="text-label-sm text-red-700/70">Flagged at {time}</span>
                              </div>
                              <p className="text-body-sm text-red-900 leading-relaxed">
                                {ticket.attendance.remarks || 'No additional notes provided.'}
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
