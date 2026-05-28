import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

export default function Dashboard() {
  const { user, token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get('http://localhost:8000/api/candidate/applications', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setApplications(res.data);
      } catch (err) {
        console.error('Failed to fetch applications:', err);
      } finally {
        setIsLoading(false);
      }
    };
    if (token) fetchApplications();
  }, [token]);

  const total     = applications.length;
  const approved  = applications.filter(a => a.status === 'approved').length;
  const hallTickets = applications.filter(a => a.hall_ticket).length;
  const recent    = applications.slice(0, 5);

  const Shimmer = ({ className }) => (
    <div className={`bg-outline-variant/30 animate-pulse rounded ${className}`} />
  );

  const getStatusClass = (status) => {
    switch (status) {
      case 'approved': return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
      case 'rejected': return 'bg-red-50 text-red-600 border border-red-100';
      default:         return 'bg-amber-50 text-amber-700 border border-amber-100';
    }
  };

  return (
    <div className="p-md lg:p-lg space-y-md max-w-7xl mx-auto w-full">
      {/* Welcome Header */}
      <div className="mb-sm">
        <h1 className="font-h2 text-[28px] font-bold text-primary dark:text-inverse-primary tracking-tight">
          Welcome back, {user?.name ? user.name.split(' ')[0] : 'Student'}!
        </h1>
        <p className="font-body-md text-on-surface-variant mt-1">Here is an overview of your exam applications and profile status.</p>
      </div>

      {/* Profile Incomplete Banner */}
      {(!user?.profile_photo_path || !user?.aadhaar_verified_at) && (
        <div className="bg-tertiary-fixed text-on-tertiary-fixed-variant px-md py-sm rounded-xl flex items-center justify-between border border-on-tertiary-container/20">
          <div className="flex items-center gap-xs font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]" data-icon="warning">warning</span>
            <span>Complete your profile to apply for exams — Add Aadhaar &amp; Photo</span>
          </div>
          <Link className="font-label-md text-label-md font-bold flex items-center gap-xs hover:underline" to="/candidate/profile">
            Complete Profile
            <span className="material-symbols-outlined text-[16px]" data-icon="arrow_forward">arrow_forward</span>
          </Link>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
        <div className="bg-white border border-outline-variant rounded-xl p-md shadow-[0_1px_4px_rgba(0,0,0,0.08)] flex items-center gap-md">
          <div className="bg-primary-fixed w-12 h-12 rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-primary" data-icon="description">description</span>
          </div>
          <div>
            <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Total Applications</p>
            {isLoading ? <Shimmer className="h-8 w-10 mt-1" /> : <h3 className="font-h1 text-h1 text-primary">{total}</h3>}
          </div>
        </div>

        <div className="bg-white border border-outline-variant rounded-xl p-md shadow-[0_1px_4px_rgba(0,0,0,0.08)] flex items-center gap-md">
          <div className="bg-surface-container w-12 h-12 rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-secondary" data-icon="verified">verified</span>
          </div>
          <div>
            <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Approved</p>
            {isLoading ? <Shimmer className="h-8 w-10 mt-1" /> : <h3 className="font-h1 text-h1 text-primary">{approved}</h3>}
          </div>
        </div>

        <div className="bg-white border border-outline-variant rounded-xl p-md shadow-[0_1px_4px_rgba(0,0,0,0.08)] flex items-center gap-md">
          <div className="bg-surface-container w-12 h-12 rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-secondary" data-icon="confirmation_number">confirmation_number</span>
          </div>
          <div>
            <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Hall Tickets</p>
            {isLoading ? <Shimmer className="h-8 w-10 mt-1" /> : <h3 className="font-h1 text-h1 text-primary">{hallTickets}</h3>}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
        {/* Left: My Applications */}
        <div className="lg:col-span-2 bg-white border border-outline-variant rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden">
          <div className="px-md py-sm border-b border-outline-variant flex justify-between items-center">
            <h2 className="font-h3 text-h3 text-primary">My Applications</h2>
            <Link className="text-primary font-label-md text-label-md hover:underline" to="/candidate/applications">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="px-md py-sm font-label-md text-label-md text-on-surface-variant">Exam Name</th>
                  <th className="px-md py-sm font-label-md text-label-md text-on-surface-variant">Date</th>
                  <th className="px-md py-sm font-label-md text-label-md text-on-surface-variant">Status</th>
                  <th className="px-md py-sm font-label-md text-label-md text-on-surface-variant">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {isLoading ? (
                  [1, 2, 3].map(i => (
                    <tr key={i}>
                      <td className="px-md py-md"><Shimmer className="h-4 w-36" /></td>
                      <td className="px-md py-md"><Shimmer className="h-4 w-24" /></td>
                      <td className="px-md py-md"><Shimmer className="h-5 w-16 rounded-full" /></td>
                      <td className="px-md py-md"><Shimmer className="h-4 w-12" /></td>
                    </tr>
                  ))
                ) : recent.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-md py-xl text-center text-on-surface-variant font-body-sm">
                      <div className="flex flex-col items-center gap-sm">
                        <span className="material-symbols-outlined text-4xl text-outline" data-icon="description">description</span>
                        <p>No applications yet. <Link to="/candidate/apply" className="text-primary hover:underline">Apply for an exam →</Link></p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  recent.map(app => (
                    <tr key={app.id} className="hover:bg-surface-container-lowest transition-colors">
                      <td className="px-md py-md">
                        <span className="font-body-md text-body-md text-on-surface font-semibold">{app.exam?.title}</span>
                      </td>
                      <td className="px-md py-md">
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          {app.exam?.exam_date ? new Date(app.exam.exam_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </span>
                      </td>
                      <td className="px-md py-md">
                        <span className={`inline-flex items-center px-xs py-base rounded-full text-[12px] font-bold capitalize ${getStatusClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-md py-md">
                        {app.hall_ticket ? (
                          <Link to={`/candidate/hall-ticket/${app.hall_ticket.id}`} className="text-primary-container font-label-md text-label-md font-bold flex items-center gap-base hover:text-primary">
                            View Ticket
                            <span className="material-symbols-outlined text-[16px]" data-icon="open_in_new">open_in_new</span>
                          </Link>
                        ) : (
                          <Link to="/candidate/applications" className="text-primary-container font-label-md text-label-md font-bold flex items-center gap-base hover:text-primary">
                            View
                            <span className="material-symbols-outlined text-[16px]" data-icon="open_in_new">open_in_new</span>
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-md flex justify-center border-t border-outline-variant bg-surface-container-lowest">
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              {isLoading ? 'Loading...' : `Showing ${recent.length} of ${total} application${total !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        {/* Right: Quick Apply */}
        <div className="bg-white border border-outline-variant rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] h-fit">
          <div className="px-md py-sm border-b border-outline-variant">
            <h2 className="font-h3 text-h3 text-primary">Quick Actions</h2>
          </div>
          <div className="p-md space-y-sm">
            <Link
              to="/candidate/apply"
              className="w-full flex items-center gap-sm p-sm bg-primary text-on-primary rounded-xl hover:opacity-90 transition-opacity active:scale-[0.98] font-label-md"
            >
              <span className="material-symbols-outlined" data-icon="assignment_add">assignment_add</span>
              Apply for an Exam
            </Link>
            <Link
              to="/candidate/applications"
              className="w-full flex items-center gap-sm p-sm bg-surface-container border border-outline-variant rounded-xl hover:bg-surface-container-high transition-colors active:scale-[0.98] font-label-md text-on-surface"
            >
              <span className="material-symbols-outlined text-primary" data-icon="history_edu">history_edu</span>
              My Applications
            </Link>
            <Link
              to="/candidate/profile"
              className="w-full flex items-center gap-sm p-sm bg-surface-container border border-outline-variant rounded-xl hover:bg-surface-container-high transition-colors active:scale-[0.98] font-label-md text-on-surface"
            >
              <span className="material-symbols-outlined text-primary" data-icon="person">person</span>
              Update Profile
            </Link>

            {/* Status Guide */}
            <div className="pt-sm mt-sm border-t border-outline-variant space-y-xs">
              <p className="text-label-sm text-on-surface-variant font-bold uppercase tracking-wide">Status Guide</p>
              <div className="flex items-center gap-xs text-label-sm">
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
                <span className="text-on-surface-variant">Pending — Under review</span>
              </div>
              <div className="flex items-center gap-xs text-label-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span className="text-on-surface-variant">Approved — Download hall ticket</span>
              </div>
              <div className="flex items-center gap-xs text-label-sm">
                <span className="w-2 h-2 rounded-full bg-red-400 shrink-0"></span>
                <span className="text-on-surface-variant">Rejected — Check reason</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
