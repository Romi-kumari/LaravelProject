import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function InvigilatorDashboard() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get('http://localhost:8000/api/invigilator/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch invigilator dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, [token]);

  const stats = data?.stats ?? { total: 0, present: 0, pending: 0, flagged: 0 };
  const exam = data?.exam;
  const center = data?.center;
  const progress = data?.progress_percent ?? 0;

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const Shimmer = ({ className }) => (
    <div className={`bg-[#c4c6cf]/30 animate-pulse rounded ${className}`} />
  );

  if (!isLoading && data && !data.assigned) {
    return (
      <div className="p-lg flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-md">
          <span className="material-symbols-outlined text-[48px] text-[#74777f]" data-icon="location_off">location_off</span>
          <h2 className="font-h2 text-h2 text-[#022448]">No Center Assigned</h2>
          <p className="text-body-md text-[#43474e]">You have not been assigned to an exam center yet. Please contact your admin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-lg max-w-7xl mx-auto space-y-md">
      {/* Row 1: Assignment Card */}
      <section className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-[#c4c6cf] p-lg overflow-hidden relative">
        <div className="flex justify-between items-start mb-md">
          <div>
            <span className="text-label-sm font-label-sm text-[#43474e] tracking-widest font-bold uppercase">YOUR ASSIGNMENT</span>
            {isLoading
              ? <Shimmer className="h-8 w-72 mt-1" />
              : <h2 className="font-h1 text-h1 text-[#022448] mt-xs">{exam?.title ?? 'No exam assigned'}</h2>
            }
          </div>
          <div className="flex items-center gap-xs bg-[#DCFCE7] text-[#16A34A] px-sm py-xs rounded-full font-label-md font-bold">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span>
            {exam ? 'Exam Day' : 'On Standby'}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-lg pt-md border-t border-[#c4c6cf]">
          <div className="flex flex-col gap-base">
            <span className="text-label-sm text-[#43474e] flex items-center gap-xs font-bold">
              <span className="material-symbols-outlined text-[18px]" data-icon="calendar_today">calendar_today</span> Date
            </span>
            {isLoading ? <Shimmer className="h-5 w-24" /> : <p className="font-body-lg font-bold text-[#022448]">{formatDate(exam?.exam_date)}</p>}
          </div>
          <div className="flex flex-col gap-base">
            <span className="text-label-sm text-[#43474e] flex items-center gap-xs font-bold">
              <span className="material-symbols-outlined text-[18px]" data-icon="schedule">schedule</span> Time
            </span>
            {isLoading ? <Shimmer className="h-5 w-20" /> : <p className="font-body-lg font-bold text-[#022448]">{formatTime(exam?.exam_date)}</p>}
          </div>
          <div className="flex flex-col gap-base">
            <span className="text-label-sm text-[#43474e] flex items-center gap-xs font-bold">
              <span className="material-symbols-outlined text-[18px]" data-icon="location_on">location_on</span> Center
            </span>
            {isLoading ? <Shimmer className="h-5 w-32" /> : <p className="font-body-lg font-bold text-[#022448] leading-tight">{center?.name ?? '—'}</p>}
          </div>
          <div className="flex flex-col gap-base">
            <span className="text-label-sm text-[#43474e] flex items-center gap-xs font-bold">
              <span className="material-symbols-outlined text-[18px]" data-icon="group">group</span> Candidates
            </span>
            {isLoading ? <Shimmer className="h-5 w-10" /> : <p className="font-body-lg font-bold text-[#022448]">{stats.total}</p>}
          </div>
        </div>

        {center?.address && (
          <div className="mt-md pt-sm flex items-center gap-xs">
            <span className="material-symbols-outlined text-[#74777f]" data-icon="map" style={{ fontSize: '20px' }}>map</span>
            <p className="text-body-sm text-[#43474e] font-bold">{center.address}</p>
          </div>
        )}
      </section>

      {/* Row 2: Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
        <div className="bg-white p-md rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-[#c4c6cf] flex items-center gap-md">
          <div className="w-12 h-12 rounded-xl bg-[#e8eef6] flex items-center justify-center text-[#022448]">
            <span className="material-symbols-outlined text-[28px]" data-icon="group">group</span>
          </div>
          <div>
            <p className="text-label-sm text-[#43474e] font-bold uppercase tracking-wider">Total Candidates</p>
            {isLoading ? <Shimmer className="h-8 w-10 mt-1" /> : <h3 className="font-h2 text-h2 text-[#022448]">{stats.total}</h3>}
          </div>
        </div>
        <div className="bg-white p-md rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-[#c4c6cf] flex items-center gap-md">
          <div className="w-12 h-12 rounded-xl bg-[#DCFCE7] flex items-center justify-center text-[#16A34A]">
            <span className="material-symbols-outlined text-[28px]" data-icon="check_circle">check_circle</span>
          </div>
          <div>
            <p className="text-label-sm text-[#43474e] font-bold uppercase tracking-wider">Present</p>
            {isLoading ? <Shimmer className="h-8 w-10 mt-1" /> : <h3 className="font-h2 text-h2 text-[#16A34A]">{stats.present}</h3>}
          </div>
        </div>
        <div className="bg-white p-md rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-[#c4c6cf] flex items-center gap-md">
          <div className="w-12 h-12 rounded-xl bg-[#ffddb2] flex items-center justify-center text-[#60410c]">
            <span className="material-symbols-outlined text-[28px]" data-icon="schedule">schedule</span>
          </div>
          <div>
            <p className="text-label-sm text-[#43474e] font-bold uppercase tracking-wider">Pending</p>
            {isLoading ? <Shimmer className="h-8 w-10 mt-1" /> : <h3 className="font-h2 text-h2 text-[#503300]">{stats.pending}</h3>}
          </div>
        </div>
        <div className="bg-white p-md rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-[#c4c6cf] flex items-center gap-md">
          <div className="w-12 h-12 rounded-xl bg-[#ffdad6] flex items-center justify-center text-[#ba1a1a]">
            <span className="material-symbols-outlined text-[28px]" data-icon="warning">warning</span>
          </div>
          <div>
            <p className="text-label-sm text-[#43474e] font-bold uppercase tracking-wider">Flagged</p>
            {isLoading ? <Shimmer className="h-8 w-10 mt-1" /> : <h3 className="font-h2 text-h2 text-[#ba1a1a]">{stats.flagged}</h3>}
          </div>
        </div>
      </div>

      {/* Row 3: Action Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
        {/* Start Verification */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-[#c4c6cf] p-lg flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-h2 text-h2 text-[#022448]">Start Verification</h3>
              <p className="text-body-md text-[#43474e] mt-xs">Scan candidate QR codes to verify identity using the secure capture portal.</p>
            </div>
            <div className="w-16 h-16 bg-[#e8eef6] rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-[32px] text-[#022448]" data-icon="qr_code_scanner">qr_code_scanner</span>
            </div>
          </div>
          <div className="mt-xl">
            <div className="bg-[#f6f9ff] p-md rounded-xl border border-dashed border-[#022448]/20 mb-md flex flex-col items-center justify-center min-h-[120px] gap-sm">
              <span className="material-symbols-outlined text-[48px] text-[#022448]/30" data-icon="qr_code_2">qr_code_2</span>
              <p className="text-label-sm text-[#74777f] font-bold">Camera scan portal ready</p>
            </div>
            <div className="flex flex-col items-center">
              <Link to="/invigilator/verify" className="bg-[#022448] text-white px-xl py-md rounded-xl font-bold font-body-md hover:opacity-90 transition-opacity active:scale-[0.98] w-full max-w-sm text-center">
                Start Verification
              </Link>
              <p className="text-label-sm text-[#43474e] mt-sm flex items-center gap-xs font-bold">
                <span className="material-symbols-outlined text-[14px]" data-icon="info">info</span>
                Make sure camera permission is enabled
              </p>
            </div>
          </div>
        </div>

        {/* Attendance List */}
        <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-[#c4c6cf] p-lg flex flex-col">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-[#e8eef6] rounded-full flex items-center justify-center mb-md">
              <span className="material-symbols-outlined text-[32px] text-[#022448]" data-icon="list_alt">list_alt</span>
            </div>
            <h3 className="font-h3 text-h3 text-[#022448]">Attendance List</h3>
            <p className="text-body-sm text-[#43474e] mt-sm px-sm">
              View all candidates and their current status, including flagged sessions and verified entries.
            </p>
          </div>

          <div className="mt-md space-y-sm flex-grow">
            <div className="flex items-center justify-between p-sm bg-[#f6f9ff] rounded-lg">
              <div className="flex items-center gap-sm">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                  <span className="material-symbols-outlined text-emerald-600 text-[16px]" data-icon="check">check</span>
                </div>
                <span className="text-label-md font-bold text-[#022448]">{stats.present} Present</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-sm bg-[#f6f9ff] rounded-lg">
              <div className="flex items-center gap-sm">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                  <span className="material-symbols-outlined text-amber-600 text-[16px]" data-icon="schedule">schedule</span>
                </div>
                <span className="text-label-md font-bold text-[#022448]">{stats.pending} Pending</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-sm bg-[#f6f9ff] rounded-lg">
              <div className="flex items-center gap-sm">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                  <span className="material-symbols-outlined text-red-600 text-[16px]" data-icon="flag">flag</span>
                </div>
                <span className="text-label-md font-bold text-[#022448]">{stats.flagged} Flagged</span>
              </div>
            </div>
          </div>

          <Link to="/invigilator/attendance" className="mt-lg border-2 border-[#022448] text-[#022448] px-md py-md rounded-xl font-bold font-body-md hover:bg-[#e8eef6] transition-colors active:scale-[0.98] w-full text-center">
            View Attendance
          </Link>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-xl border border-[#c4c6cf] p-md">
        <div className="flex justify-between items-center mb-xs">
          <span className="text-label-sm font-label-sm text-[#43474e] font-bold">OVERALL VERIFICATION PROGRESS</span>
          <span className="text-label-sm font-bold text-[#022448]">{isLoading ? '—' : `${progress}%`}</span>
        </div>
        <div className="w-full bg-[#dde3eb] h-2 rounded-full overflow-hidden">
          <div
            className="bg-[#022448] h-full rounded-full transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
