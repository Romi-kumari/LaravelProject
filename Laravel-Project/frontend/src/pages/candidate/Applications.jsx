import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function Applications() {
  const { token } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rejectionDetailApp, setRejectionDetailApp] = useState(null);
  const [centers, setCenters] = useState([]);

  useEffect(() => {
    const fetchApplicationsAndCenters = async () => {
      try {
        setIsLoading(true);
        const [appRes, centerRes] = await Promise.all([
          axios.get('http://localhost:8000/api/candidate/applications', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('http://localhost:8000/api/candidate/centers', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setApplications(appRes.data);
        setCenters(centerRes.data);
      } catch (error) {
        console.error('Failed to fetch applications or centers:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchApplicationsAndCenters();
  }, [token]);

  const filteredApplications = applications.filter(app => 
    app.exam.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusClass = (status) => {
    switch (status) {
      case 'approved': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'rejected': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-amber-50 text-amber-700 border-amber-100';
    }
  };

  return (
    <div className="p-lg max-w-[1200px] mx-auto min-h-[calc(100vh-64px)]">
      {/* Main Content Container Card */}
      <div className="bg-surface-container-lowest shadow-[0_1px_4px_rgba(0,0,0,0.08)] border border-[#E2E8F0] rounded-xl overflow-hidden">
        
        {/* Search and Filter Header */}
        <div className="p-lg border-b border-outline-variant">
          <div className="relative w-full max-w-[400px]">
            <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline" data-icon="search">search</span>
            <input 
              type="text" 
              className="w-full pl-[48px] pr-sm py-xs border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all font-body-sm text-body-sm" 
              placeholder="Search by exam name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Applications Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low">
              <tr>
                <th className="px-lg py-sm font-label-md text-label-md text-secondary border-none">#</th>
                <th className="px-lg py-sm font-label-md text-label-md text-secondary border-none">Exam Name</th>
                <th className="px-lg py-sm font-label-md text-label-md text-secondary border-none">Applied On</th>
                <th className="px-lg py-sm font-label-md text-label-md text-secondary border-none">Center Preference</th>
                <th className="px-lg py-sm font-label-md text-label-md text-secondary border-none">Status</th>
                <th className="px-lg py-sm font-label-md text-label-md text-secondary border-none">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-lg py-xl text-center text-on-surface-variant font-body-sm">
                    Loading your applications...
                  </td>
                </tr>
              ) : filteredApplications.length > 0 ? (
                filteredApplications.map((app, index) => (
                  <tr key={app.id} className="hover:bg-surface-bright transition-colors">
                    <td className="px-lg py-md font-body-sm text-body-sm text-on-surface">{index + 1}</td>
                    <td className="px-lg py-md font-body-sm text-body-sm font-semibold text-primary">{app.exam.title}</td>
                    <td className="px-lg py-md font-body-sm text-body-sm text-on-surface-variant">{new Date(app.created_at).toLocaleDateString()}</td>
                    <td className="px-lg py-md font-body-sm text-body-sm text-on-surface-variant max-w-[250px] truncate">
                      {app.preferences && app.preferences.length > 0
                        ? app.preferences.map((prefId, idx) => {
                            const c = centers.find(x => x.id === Number(prefId));
                            return c ? `${idx + 1}. ${c.name}` : `Pref ${idx + 1}`;
                          }).join(', ')
                        : 'Not specified'}
                    </td>
                    <td className="px-lg py-md">
                      <span className={`inline-flex items-center px-xs py-base rounded-full text-label-sm border capitalize ${getStatusClass(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-lg py-md">
                      {app.hall_ticket ? (
                        <Link to={`/candidate/hall-ticket/${app.hall_ticket.id}`} className="flex items-center gap-xs text-primary font-label-md text-label-md hover:underline decoration-2 underline-offset-4">
                          <span className="material-symbols-outlined text-[18px]" data-icon="download">download</span>
                          View Hall Ticket
                        </Link>
                      ) : app.status === 'approved' ? (
                        <span className="font-body-sm text-body-sm text-secondary italic">Center allocation pending</span>
                      ) : app.status === 'rejected' ? (
                        <button
                          onClick={() => setRejectionDetailApp(app)}
                          className="text-red-600 font-label-md text-label-md hover:underline decoration-2 underline-offset-4 flex items-center gap-xs"
                        >
                          <span className="material-symbols-outlined text-[16px]" data-icon="info">info</span>
                          View Reason
                        </button>
                      ) : (
                        <span className="font-body-sm text-body-sm text-secondary italic">No actions available</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-lg py-xl text-center text-on-surface-variant font-body-sm">
                    No applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contextual Help / Status Guidance */}
      <div className="mt-lg grid grid-cols-1 md:grid-cols-3 gap-md pb-lg">
        <div className="bg-white p-md rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] border border-[#E2E8F0] flex gap-sm items-start">
          <span className="material-symbols-outlined text-primary mt-1" data-icon="info">info</span>
          <div>
            <h4 className="font-label-md text-label-md text-primary mb-1">Status: Pending</h4>
            <p className="text-body-sm text-on-surface-variant">Your application is under review by the examination cell. Usually takes 3-5 working days.</p>
          </div>
        </div>
        <div className="bg-white p-md rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] border border-[#E2E8F0] flex gap-sm items-start">
          <span className="material-symbols-outlined text-emerald-600 mt-1" data-icon="check_circle">check_circle</span>
          <div>
            <h4 className="font-label-md text-label-md text-emerald-700 mb-1">Status: Approved</h4>
            <p className="text-body-sm text-on-surface-variant">Congratulations! You can now view your hall ticket and proceed to the center on exam day.</p>
          </div>
        </div>
        <div className="bg-white p-md rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] border border-[#E2E8F0] flex gap-sm items-start">
          <span className="material-symbols-outlined text-error mt-1" data-icon="cancel">cancel</span>
          <div>
            <h4 className="font-label-md text-label-md text-error mb-1">Status: Rejected</h4>
            <p className="text-body-sm text-on-surface-variant">Please check the reason for rejection and re-apply or contact the helpdesk.</p>
          </div>
        </div>
      </div>
      {/* Rejection Detail Modal */}
      {rejectionDetailApp && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-red-100 overflow-hidden">
            <div className="p-md bg-red-50 text-red-700 flex items-center gap-sm border-b border-red-100">
              <span className="material-symbols-outlined" data-icon="cancel">cancel</span>
              <h3 className="font-h3 text-h3">Application Rejected</h3>
            </div>
            <div className="p-md space-y-sm">
              <p className="text-body-sm text-on-surface-variant">
                Your application for <strong className="text-on-surface">{rejectionDetailApp.exam.title}</strong> was rejected.
              </p>
              <div className="p-sm bg-red-50 rounded-lg border border-red-100">
                <p className="text-label-sm text-red-700 uppercase tracking-wide mb-xs">Reason:</p>
                <p className="text-body-sm text-on-surface">
                  {rejectionDetailApp.admin_remarks || 'No specific reason was provided. Please contact the helpdesk.'}
                </p>
              </div>
            </div>
            <div className="p-md border-t border-outline-variant flex justify-end">
              <button
                onClick={() => setRejectionDetailApp(null)}
                className="px-lg py-xs bg-primary text-on-primary rounded-lg font-label-md hover:opacity-90 transition-opacity"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
