import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

const StatCard = ({ icon, label, value, color = '#022448', accent = null, loading }) => (
  <div className={`bg-white p-sm rounded-xl border shadow-[0_1px_4px_rgba(0,0,0,0.08)] flex flex-col justify-between h-28 hover:-translate-y-1 transition-transform cursor-default ${accent ? `border-l-[3px] ${accent} border-[#c4c6cf]` : 'border-[#c4c6cf]'}`}>
    <div className="flex justify-between items-start">
      <span className="material-symbols-outlined" style={{ color }} data-icon={icon}>{icon}</span>
    </div>
    <div>
      <p className="text-[#43474e] text-label-sm">{label}</p>
      {loading
        ? <div className="h-7 w-12 bg-[#e8eef6] rounded animate-pulse mt-1" />
        : <p className="text-h2 font-h2" style={{ color }}>{value ?? 0}</p>
      }
    </div>
  </div>
);

export default function AdminDashboard() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingApps, setPendingApps] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get('http://localhost:8000/api/admin/dashboard-stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data.stats);
        setPendingApps(res.data.pending_applications);
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  return (
    <div className="p-md space-y-md">

      {/* Row 1: Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-sm">
        <StatCard icon="book"        label="Total Exams"       value={stats?.total_exams}        loading={isLoading} />
        <StatCard icon="check_circle" label="Active Exams"     value={stats?.active_exams}       loading={isLoading} color="#2563eb" />
        <StatCard icon="group"        label="Total Candidates" value={stats?.total_candidates}   loading={isLoading} />
        <StatCard icon="schedule"     label="Pending Approvals" value={stats?.pending_approvals} loading={isLoading} color="#d97706" accent="border-l-amber-500" />
        <StatCard icon="location_on"  label="Exam Centers"     value={stats?.total_centers}      loading={isLoading} color="#059669" />
        <StatCard icon="badge"        label="Invigilators"     value={stats?.total_invigilators} loading={isLoading} />
      </div>

      {/* Row 2: Pending Approvals table + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-md">

        {/* Pending Applications Table */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#c4c6cf] shadow-[0_1px_4px_rgba(0,0,0,0.08)] flex flex-col">
          <div className="p-md border-b border-[#c4c6cf] flex justify-between items-center">
            <div className="flex items-center gap-sm">
              <h2 className="text-h3 font-h3 text-[#161c22]">Pending Approvals</h2>
              {!isLoading && stats?.pending_approvals > 0 && (
                <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {stats.pending_approvals}
                </span>
              )}
            </div>
            <button
              onClick={() => navigate('/admin/registrations')}
              className="text-[#022448] font-label-md hover:underline transition-all"
            >
              View All →
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead className="bg-[#e8eef6]">
                <tr>
                  <th className="px-md py-sm text-label-sm text-[#43474e]">Candidate</th>
                  <th className="px-md py-sm text-label-sm text-[#43474e]">Exam</th>
                  <th className="px-md py-sm text-label-sm text-[#43474e]">Applied On</th>
                  <th className="px-md py-sm text-label-sm text-[#43474e] text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c4c6cf]">
                {isLoading ? (
                  [1, 2, 3].map(i => (
                    <tr key={i}>
                      <td className="px-md py-md">
                        <div className="flex items-center gap-sm">
                          <div className="w-8 h-8 rounded-full bg-[#e8eef6] animate-pulse" />
                          <div className="h-4 w-28 bg-[#e8eef6] rounded animate-pulse" />
                        </div>
                      </td>
                      <td className="px-md py-md"><div className="h-4 w-36 bg-[#e8eef6] rounded animate-pulse" /></td>
                      <td className="px-md py-md"><div className="h-4 w-24 bg-[#e8eef6] rounded animate-pulse" /></td>
                      <td className="px-md py-md text-right"><div className="h-7 w-16 bg-[#e8eef6] rounded animate-pulse ml-auto" /></td>
                    </tr>
                  ))
                ) : pendingApps.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-md py-xl text-center text-body-sm text-[#43474e]">
                      <div className="flex flex-col items-center gap-sm py-md">
                        <span className="material-symbols-outlined text-4xl text-[#c4c6cf]" data-icon="check_circle">check_circle</span>
                        <p>No pending applications — all caught up!</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pendingApps.map(app => (
                    <tr key={app.id} className="hover:bg-[#eef4fc] transition-colors">
                      <td className="px-md py-md">
                        <div className="flex items-center gap-sm">
                          <div className="w-8 h-8 rounded-full bg-[#adc8f5] flex items-center justify-center text-[#022448] font-bold text-[10px] shrink-0">
                            {app.initials}
                          </div>
                          <div>
                            <span className="text-body-md font-medium text-[#161c22] block">{app.name}</span>
                            <span className="text-label-sm text-[#74777f]">{app.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-md py-md text-body-sm text-[#43474e] max-w-[180px] truncate">{app.exam}</td>
                      <td className="px-md py-md text-body-sm text-[#43474e] whitespace-nowrap">{app.applied_on}</td>
                      <td className="px-md py-md text-right">
                        <button
                          onClick={() => navigate('/admin/registrations')}
                          className="bg-[#022448] text-white px-sm py-1.5 rounded-lg text-label-sm hover:opacity-90 transition-opacity"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-[#c4c6cf] shadow-[0_1px_4px_rgba(0,0,0,0.08)] flex flex-col">
          <div className="p-md border-b border-[#c4c6cf]">
            <h2 className="text-h3 font-h3 text-[#161c22]">Quick Actions</h2>
          </div>
          <div className="flex-1 p-md space-y-sm">
            {[
              { icon: 'book',       label: '+ Create Exam',       sub: 'Set up a new exam session',   path: '/admin/exams'          },
              { icon: 'location_on',label: '+ Add Center',        sub: 'Register a test location',    path: '/admin/centers'        },
              { icon: 'person_add', label: '+ Add Invigilator',   sub: 'Assign staff accounts',       path: '/admin/centers'        },
              { icon: 'assignment_turned_in', label: 'Review Registrations', sub: 'Approve or reject candidates', path: '/admin/registrations' },
            ].map(({ icon, label, sub, path }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="w-full flex items-center gap-sm p-sm bg-[#f6f9ff] border border-[#e8eef6] rounded-xl hover:border-[#022448] hover:bg-[#d5e3ff]/20 transition-all text-left group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#e3e9f1] flex items-center justify-center group-hover:bg-[#1e3a5f]/20 shrink-0">
                  <span className="material-symbols-outlined text-[#022448] text-[20px]" data-icon={icon}>{icon}</span>
                </div>
                <div>
                  <p className="text-body-sm font-bold text-[#161c22]">{label}</p>
                  <p className="text-label-sm text-[#43474e]">{sub}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Summary Footer */}
      {!isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-sm">
          {[
            { label: 'Total Applications', value: `${stats?.total_applications ?? 0} (${stats?.pending_approvals ?? 0} pending)`, icon: 'description' },
            { label: 'Registered Centers', value: stats?.total_centers ?? 0, icon: 'location_on' },
            { label: 'Active Exams',       value: stats?.active_exams ?? 0,  icon: 'event' },
            { label: 'Staff Assigned',     value: stats?.total_invigilators ?? 0, icon: 'badge' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-white rounded-xl border border-[#c4c6cf] p-sm flex items-center gap-sm shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
              <span className="material-symbols-outlined text-[#022448] text-[22px]" data-icon={icon}>{icon}</span>
              <div>
                <p className="text-label-sm text-[#74777f]">{label}</p>
                <p className="font-bold text-[#161c22] text-body-md">{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
