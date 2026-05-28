import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function ManageExams() {
  const { token } = useAuth();
  const [isCreatePanelOpen, setIsCreatePanelOpen] = useState(false);
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    exam_date: '',
    exam_time: '',
    application_start_date: '',
    application_end_date: '',
    base_fee: 0,
    status: 'upcoming'
  });

  const [editFormData, setEditFormData] = useState({
    id: '',
    title: '',
    description: '',
    exam_date: '',
    exam_time: '',
    application_start_date: '',
    application_end_date: '',
    base_fee: 0,
    status: 'upcoming'
  });

  const fetchExams = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('http://localhost:8000/api/admin/exams', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setExams(response.data);
    } catch (error) {
      console.error('Failed to fetch exams:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const handleEditClick = (exam) => {
    const dateObj = new Date(exam.exam_date);
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const timeStr = dateObj.toTimeString().split(' ')[0].substring(0, 5);

    const formatDateTimeLocal = (dateString) => {
      if (!dateString) return '';
      const d = new Date(dateString);
      const pad = (num) => String(num).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    setEditFormData({
      id: exam.id,
      title: exam.title,
      description: exam.description || '',
      exam_date: dateStr,
      exam_time: timeStr,
      application_start_date: formatDateTimeLocal(exam.application_start_date),
      application_end_date: formatDateTimeLocal(exam.application_end_date),
      base_fee: exam.base_fee,
      status: exam.status  // use the real backend value directly
    });
    setIsEditPanelOpen(true);
  };

  const handleEditSubmit = async () => {
    try {
      const examDateTime = `${editFormData.exam_date} ${editFormData.exam_time}:00`;
      
      await axios.put(`http://localhost:8000/api/admin/exams/${editFormData.id}`, {
        ...editFormData,
        exam_date: examDateTime,
        // status is already a valid backend value (upcoming/active/completed)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setIsEditPanelOpen(false);
      fetchExams();
    } catch (error) {
      console.error('Failed to update exam:', error);
      if (error.response?.data?.errors) {
        alert(`Validation Error:\n${Object.values(error.response.data.errors).flat().join('\n')}`);
      } else {
        alert(error.response?.data?.message || 'Failed to update exam.');
      }
    }
  };

  const handleSubmit = async () => {
    try {
      // Combine date and time
      const examDateTime = `${formData.exam_date} ${formData.exam_time}:00`;
      
      await axios.post('http://localhost:8000/api/admin/exams', {
        ...formData,
        exam_date: examDateTime,
        // status is already a valid backend value (upcoming/active/completed)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setIsCreatePanelOpen(false);
      setFormData({
        title: '', description: '', exam_date: '', exam_time: '', 
        application_start_date: '', application_end_date: '', base_fee: 0, status: 'upcoming'
      });
      fetchExams();
    } catch (error) {
      console.error('Failed to create exam:', error);
      if (error.response && error.response.data && error.response.data.errors) {
        const errorMessages = Object.values(error.response.data.errors).flat().join('\n');
        alert(`Validation Error:\n${errorMessages}`);
      } else {
        alert(error.response?.data?.message || 'Failed to create exam. Please check all fields.');
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this exam?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/admin/exams/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchExams();
    } catch (error) {
      console.error('Failed to delete exam:', error);
    }
  };

  return (
    <div className="p-lg max-w-[1200px] mx-auto relative">
      {/* Filter Row */}
      <div className="flex flex-col md:flex-row gap-md items-center justify-between mb-lg">
        <div className="relative w-full md:w-[400px]">
          <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-[#74777f]" data-icon="search">search</span>
          <input 
            className="w-full pl-xl pr-sm py-sm bg-white border border-[#c4c6cf] rounded-xl focus:ring-2 focus:ring-[#022448] focus:border-[#022448] transition-all font-body-sm outline-none" 
            placeholder="Search exams..." 
            type="text"
          />
        </div>
        <div className="flex items-center gap-sm w-full md:w-auto">
          <span className="font-label-md text-[#5c5e62] whitespace-nowrap">Filter by Status:</span>
          <select className="bg-white border border-[#c4c6cf] rounded-xl px-md py-sm font-body-sm text-[#161c22] focus:ring-2 focus:ring-[#022448] outline-none">
            <option>All Statuses</option>
            <option>Draft</option>
            <option>Published</option>
            <option>Closed</option>
          </select>
          <button 
            onClick={() => setIsCreatePanelOpen(true)}
            className="ml-sm bg-[#022448] text-white px-md py-sm rounded-lg font-label-md transition-transform hover:opacity-90 active:scale-[0.98] whitespace-nowrap"
          >
            + Create Exam
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white border border-[#c4c6cf] rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#eef4fc] border-b border-[#c4c6cf]">
                <th className="px-md py-sm font-label-md text-[#5c5e62] uppercase tracking-wider">Exam Name</th>
                <th className="px-md py-sm font-label-md text-[#5c5e62] uppercase tracking-wider">Date</th>
                <th className="px-md py-sm font-label-md text-[#5c5e62] uppercase tracking-wider text-center">Fee</th>
                <th className="px-md py-sm font-label-md text-[#5c5e62] uppercase tracking-wider">Status</th>
                <th className="px-md py-sm font-label-md text-[#5c5e62] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c4c6cf]">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-md py-xl text-center text-[#5c5e62]">Loading exams...</td>
                </tr>
              ) : exams.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-md py-xl text-center text-[#5c5e62]">No exams found. Click '+ Create Exam' to add one.</td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-[#e8eef6] transition-colors group">
                    <td className="px-md py-md">
                      <div className="flex flex-col">
                        <span className="font-label-md text-[#161c22]">{exam.title}</span>
                        <code className="text-[12px] font-mono text-[#44474a] bg-[#dedfe3] px-base py-[2px] rounded w-fit mt-xs">EXAM-{exam.id.toString().padStart(4, '0')}</code>
                      </div>
                    </td>
                    <td className="px-md py-md font-body-sm text-[#43474e]">
                      {new Date(exam.exam_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      <br/>
                      <span className="text-[12px] text-[#74777f]">
                        {new Date(exam.exam_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </td>
                    <td className="px-md py-md font-body-sm text-[#43474e] text-center">₹{exam.base_fee}</td>
                    <td className="px-md py-md">
                      <span className={`inline-flex items-center px-sm py-[2px] rounded-full font-label-sm ${
                        exam.status === 'active' ? 'bg-[#d5e3ff] text-[#022448]' :
                        exam.status === 'upcoming' ? 'bg-[#dedfe3] text-[#5c5e62]' :
                        'bg-[#ffddb2] text-[#341f00]'
                      }`}>
                        {exam.status.charAt(0).toUpperCase() + exam.status.slice(1)}
                      </span>
                    </td>
                     <td className="px-md py-md text-right">
                      <div className="flex items-center justify-end gap-xs">
                        <button onClick={() => handleEditClick(exam)} className="p-xs hover:bg-[#dde3eb] rounded-lg text-[#74777f] group-hover:text-[#022448] transition-colors">
                          <span className="material-symbols-outlined" data-icon="edit">edit</span>
                        </button>
                        <button onClick={() => handleDelete(exam.id)} className="p-xs hover:bg-[#ffdad6] rounded-lg text-[#74777f] group-hover:text-[#ba1a1a] transition-colors">
                          <span className="material-symbols-outlined" data-icon="delete">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-in Panel Overlay */}
      {isCreatePanelOpen && (
        <div className="fixed inset-0 bg-[#022448]/20 backdrop-blur-sm z-[60] flex justify-end">
          {/* Panel */}
          <div className="w-[480px] h-full bg-white shadow-[-8px_0_32px_rgba(0,0,0,0.1)] flex flex-col animate-slide-in">
            {/* Panel Header */}
            <div className="px-lg py-md border-b border-[#c4c6cf] flex items-center justify-between">
              <h2 className="text-h2 font-h2 text-[#022448]">Create Exam</h2>
              <button 
                onClick={() => setIsCreatePanelOpen(false)}
                className="p-xs hover:bg-[#dde3eb] rounded-full transition-colors"
              >
                <span className="material-symbols-outlined" data-icon="close">close</span>
              </button>
            </div>
            
            {/* Panel Body */}
            <div className="flex-1 overflow-y-auto p-lg space-y-md">
              {/* Basic Info Section */}
              <section className="space-y-sm">
                <div className="flex items-center gap-xs text-[#022448] font-label-md mb-xs">
                  <span className="material-symbols-outlined text-[18px]" data-icon="info">info</span>
                  BASIC INFORMATION
                </div>
                <div className="space-y-xs">
                  <label className="font-label-md text-[#43474e]">Exam Name</label>
                  <input name="title" value={formData.title} onChange={handleChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="e.g. B.Tech Semester 3 — CSE" type="text" />
                </div>
                <div className="space-y-xs">
                  <label className="font-label-md text-[#43474e]">Description & Instructions</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none transition-all resize-none" placeholder="Enter instructions for candidates..." rows="4"></textarea>
                </div>
              </section>
              
              <hr className="border-[#c4c6cf]" />
              
              {/* Schedule Section */}
              <section className="space-y-sm">
                <div className="flex items-center gap-xs text-[#022448] font-label-md mb-xs">
                  <span className="material-symbols-outlined text-[18px]" data-icon="calendar_month">calendar_month</span>
                  SCHEDULE & FEES
                </div>
                <div className="grid grid-cols-2 gap-sm">
                  <div className="space-y-xs">
                     <label className="font-label-md text-[#43474e]">Application Start</label>
                     <input name="application_start_date" value={formData.application_start_date} onChange={handleChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" type="datetime-local" />
                  </div>
                  <div className="space-y-xs">
                     <label className="font-label-md text-[#43474e]">Application End</label>
                     <input name="application_end_date" value={formData.application_end_date} onChange={handleChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" type="datetime-local" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-sm mt-sm">
                  <div className="space-y-xs">
                    <label className="font-label-md text-[#43474e]">Exam Date</label>
                    <input name="exam_date" value={formData.exam_date} onChange={handleChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" type="date" />
                  </div>
                  <div className="space-y-xs">
                    <label className="font-label-md text-[#43474e]">Exam Time</label>
                    <input name="exam_time" value={formData.exam_time} onChange={handleChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" type="time" />
                  </div>
                </div>
                <div className="space-y-xs mt-sm">
                   <label className="font-label-md text-[#43474e]">Base Fee (₹)</label>
                   <input name="base_fee" value={formData.base_fee} onChange={handleChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" placeholder="0" type="number" />
                </div>
              </section>
              
              <hr className="border-[#c4c6cf]" />
              
              {/* Status Section */}
              <section className="space-y-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-[#161c22]">Publish Immediately</p>
                    <p className="text-[12px] text-[#43474e]">Make this exam visible to candidates right away</p>
                  </div>
                  <button 
                    onClick={() => setFormData({...formData, status: formData.status === 'active' ? 'upcoming' : 'active'})}
                    className={`w-12 h-6 rounded-full relative transition-colors ${formData.status === 'active' ? 'bg-[#022448]' : 'bg-[#c4c6cf]'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.status === 'active' ? 'right-1' : 'left-1'}`}></span>
                  </button>
                </div>
              </section>
            </div>
            
            {/* Panel Footer */}
            <div className="p-lg border-t border-[#c4c6cf] space-y-md">
              <button 
                onClick={handleSubmit}
                className="w-full bg-[#022448] text-white py-md rounded-xl font-h3 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-sm"
              >
                <span className="material-symbols-outlined text-[20px]" data-icon="save">save</span>
                Save Exam
              </button>
              <div className="text-center">
                <button 
                  onClick={() => setIsCreatePanelOpen(false)}
                  className="text-[#5c5e62] hover:text-[#022448] font-label-md transition-colors"
                >
                  Cancel and Exit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-in Panel Overlay: Edit Exam */}
      {isEditPanelOpen && (
        <div className="fixed inset-0 bg-[#022448]/20 backdrop-blur-sm z-[60] flex justify-end">
          <div className="w-[480px] h-full bg-white shadow-[-8px_0_32px_rgba(0,0,0,0.1)] flex flex-col animate-slide-in">
            {/* Panel Header */}
            <div className="px-lg py-md border-b border-[#c4c6cf] flex items-center justify-between">
              <h2 className="text-h2 font-h2 text-[#022448]">Edit Exam</h2>
              <button 
                onClick={() => setIsEditPanelOpen(false)}
                className="p-xs hover:bg-[#dde3eb] rounded-full transition-colors"
              >
                <span className="material-symbols-outlined" data-icon="close">close</span>
              </button>
            </div>
            
            {/* Panel Body */}
            <div className="flex-1 overflow-y-auto p-lg space-y-md">
              {/* Basic Info Section */}
              <section className="space-y-sm">
                <div className="flex items-center gap-xs text-[#022448] font-label-md mb-xs">
                  <span className="material-symbols-outlined text-[18px]" data-icon="info">info</span>
                  BASIC INFORMATION
                </div>
                <div className="space-y-xs">
                  <label className="font-label-md text-[#43474e]">Exam Name</label>
                  <input name="title" value={editFormData.title} onChange={handleEditChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="e.g. B.Tech Semester 3 — CSE" type="text" />
                </div>
                <div className="space-y-xs">
                  <label className="font-label-md text-[#43474e]">Description & Instructions</label>
                  <textarea name="description" value={editFormData.description} onChange={handleEditChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none transition-all resize-none" placeholder="Enter instructions for candidates..." rows="4"></textarea>
                </div>
              </section>
              
              <hr className="border-[#c4c6cf]" />
              
              {/* Schedule Section */}
              <section className="space-y-sm">
                <div className="flex items-center gap-xs text-[#022448] font-label-md mb-xs">
                  <span className="material-symbols-outlined text-[18px]" data-icon="calendar_month">calendar_month</span>
                  SCHEDULE & FEES
                </div>
                <div className="grid grid-cols-2 gap-sm">
                  <div className="space-y-xs">
                     <label className="font-label-md text-[#43474e]">Application Start</label>
                     <input name="application_start_date" value={editFormData.application_start_date} onChange={handleEditChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" type="datetime-local" />
                  </div>
                  <div className="space-y-xs">
                     <label className="font-label-md text-[#43474e]">Application End</label>
                     <input name="application_end_date" value={editFormData.application_end_date} onChange={handleEditChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" type="datetime-local" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-sm mt-sm">
                  <div className="space-y-xs">
                    <label className="font-label-md text-[#43474e]">Exam Date</label>
                    <input name="exam_date" value={editFormData.exam_date} onChange={handleEditChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" type="date" />
                  </div>
                  <div className="space-y-xs">
                    <label className="font-label-md text-[#43474e]">Exam Time</label>
                    <input name="exam_time" value={editFormData.exam_time} onChange={handleEditChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" type="time" />
                  </div>
                </div>
                <div className="space-y-xs mt-sm">
                   <label className="font-label-md text-[#43474e]">Base Fee (₹)</label>
                   <input name="base_fee" value={editFormData.base_fee} onChange={handleEditChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-sm focus:ring-2 focus:ring-[#022448] outline-none" placeholder="0" type="number" />
                </div>
              </section>
              
              <hr className="border-[#c4c6cf]" />
              
              {/* Status Section */}
              <section className="space-y-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-[#161c22]">Publish Immediately</p>
                    <p className="text-[12px] text-[#43474e]">Make this exam visible to candidates right away</p>
                  </div>
                  <button 
                    onClick={() => setEditFormData({...editFormData, status: editFormData.status === 'active' ? 'upcoming' : 'active'})}
                    className={`w-12 h-6 rounded-full relative transition-colors ${editFormData.status === 'active' ? 'bg-[#022448]' : 'bg-[#c4c6cf]'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${editFormData.status === 'active' ? 'right-1' : 'left-1'}`}></span>
                  </button>
                </div>
              </section>
            </div>
            
            {/* Panel Footer */}
            <div className="p-lg border-t border-[#c4c6cf] space-y-md">
              <button 
                onClick={handleEditSubmit}
                className="w-full bg-[#022448] text-white py-md rounded-xl font-h3 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-sm"
              >
                <span className="material-symbols-outlined text-[20px]" data-icon="save">save</span>
                Save Changes
              </button>
              <div className="text-center">
                <button 
                  onClick={() => setIsEditPanelOpen(false)}
                  className="text-[#5c5e62] hover:text-[#022448] font-label-md transition-colors"
                >
                  Cancel and Exit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
