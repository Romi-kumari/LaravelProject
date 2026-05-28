import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function Centers() {
  const { token } = useAuth();
  const [isAddCenterOpen, setIsAddCenterOpen] = useState(false);
  const [isEditCenterOpen, setIsEditCenterOpen] = useState(false);
  const [isAddInvigilatorOpen, setIsAddInvigilatorOpen] = useState(false);
  const [centers, setCenters] = useState([]);
  const [invigilators, setInvigilators] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [centerFormData, setCenterFormData] = useState({
    name: '',
    code: '',
    address: '',
    capacity: '',
    contact_info: ''
  });

  const [editCenterFormData, setEditCenterFormData] = useState({
    id: '',
    name: '',
    code: '',
    address: '',
    capacity: '',
    contact_info: ''
  });

  const [invigilatorFormData, setInvigilatorFormData] = useState({
    name: '',
    email: '',
    phone: '',
    assigned_center_id: ''
  });

  const fetchCentersAndInvigilators = async () => {
    try {
      setIsLoading(true);
      const [centersRes, invigilatorsRes] = await Promise.all([
        axios.get('http://localhost:8000/api/admin/centers', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:8000/api/admin/invigilators', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setCenters(centersRes.data);
      setInvigilators(invigilatorsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCentersAndInvigilators();
  }, [token]);

  const handleCenterChange = (e) => {
    setCenterFormData({ ...centerFormData, [e.target.name]: e.target.value });
  };

  const handleCenterSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/api/admin/centers', centerFormData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsAddCenterOpen(false);
      setCenterFormData({ name: '', code: '', address: '', capacity: '', contact_info: '' });
      fetchCentersAndInvigilators();
    } catch (error) {
      console.error('Failed to add center:', error);
      if (error.response && error.response.data && error.response.data.errors) {
        const errorMessages = Object.values(error.response.data.errors).flat().join('\n');
        alert(`Validation Error:\n${errorMessages}`);
      } else {
        alert(error.response?.data?.message || 'Failed to add center. Please try again.');
      }
    }
  };

  const handleEditCenterClick = (center) => {
    setEditCenterFormData(center);
    setIsEditCenterOpen(true);
  };

  const handleEditCenterChange = (e) => {
    setEditCenterFormData({ ...editCenterFormData, [e.target.name]: e.target.value });
  };

  const handleEditCenterSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:8000/api/admin/centers/${editCenterFormData.id}`, editCenterFormData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditCenterOpen(false);
      fetchCentersAndInvigilators();
    } catch (error) {
      console.error('Failed to update center:', error);
      if (error.response && error.response.data && error.response.data.errors) {
        const errorMessages = Object.values(error.response.data.errors).flat().join('\n');
        alert(`Validation Error:\n${errorMessages}`);
      } else {
        alert(error.response?.data?.message || 'Failed to update center.');
      }
    }
  };

  const handleInvigilatorChange = (e) => {
    setInvigilatorFormData({ ...invigilatorFormData, [e.target.name]: e.target.value });
  };

  const handleInvigilatorSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/api/admin/invigilators', invigilatorFormData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsAddInvigilatorOpen(false);
      setInvigilatorFormData({ name: '', email: '', phone: '', assigned_center_id: '' });
      fetchCentersAndInvigilators();
      alert(`Invigilator created successfully!\n\nTemporary Password: ${res.data.temp_password}\n\nPlease copy and share this password with the invigilator.`);
    } catch (error) {
      console.error('Failed to add invigilator:', error);
      if (error.response?.data?.errors) {
        alert(`Validation Error:\n${Object.values(error.response.data.errors).flat().join('\n')}`);
      } else {
        alert(error.response?.data?.message || 'Failed to add invigilator.');
      }
    }
  };

  const handleInvigilatorDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this invigilator?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/admin/invigilators/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCentersAndInvigilators();
    } catch (error) {
      console.error('Failed to delete invigilator:', error);
      alert(error.response?.data?.message || 'Failed to delete invigilator.');
    }
  };

  const handleCenterDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this center?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/admin/centers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCentersAndInvigilators();
    } catch (error) {
      console.error('Failed to delete center:', error);
      alert(error.response?.data?.message || 'Failed to delete center.');
    }
  };

  return (
    <div className="p-lg space-y-md max-w-[1400px] mx-auto">
      {/* SECTION 1: EXAM CENTERS */}
      <section>
        <div className="flex justify-between items-center mb-sm">
          <h2 className="font-h2 text-h2 text-[#022448]">Exam Centers</h2>
          <button 
            onClick={() => setIsAddCenterOpen(true)}
            className="flex items-center gap-xs px-md py-base border border-[#022448] text-[#022448] font-label-md rounded-lg hover:bg-[#adc8f5]/10 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" data-icon="add">add</span>
            Add Center
          </button>
        </div>
        
        {isLoading ? (
          <p className="text-[#5c5e62] py-md">Loading centers...</p>
        ) : centers.length === 0 ? (
          <p className="text-[#5c5e62] py-md">No centers configured. Click 'Add Center' to create one.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
            {centers.map(center => (
              <div key={center.id} className="bg-white p-sm rounded-xl border border-[#c4c6cf] shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition-transform hover:scale-[1.01]">
                <div className="flex justify-between items-start mb-base">
                  <h3 className="font-h3 text-h3 text-[#022448]">{center.name}</h3>
                  <div className="flex gap-base">
                    <button onClick={() => handleEditCenterClick(center)} className="p-base hover:bg-[#e8eef6] rounded-lg text-[#74777f]">
                      <span className="material-symbols-outlined text-[20px]" data-icon="edit">edit</span>
                    </button>
                    <button onClick={() => handleCenterDelete(center.id)} className="p-base hover:bg-[#ffdad6]/20 rounded-lg text-[#ba1a1a]">
                      <span className="material-symbols-outlined text-[20px]" data-icon="delete">delete</span>
                    </button>
                  </div>
                </div>
                <p className="text-body-sm text-[#5c5e62] mb-sm flex items-center gap-base">
                  <span className="material-symbols-outlined text-[#74777f] text-[16px]" data-icon="location_on">location_on</span>
                  {center.address}
                </p>
                <div className="flex justify-between items-end border-t border-[#c4c6cf] pt-sm mt-sm">
                  <div>
                    <p className="text-label-sm text-[#74777f] uppercase tracking-tight">Capacity</p>
                    <p className="font-label-md text-[#022448]">{center.capacity} Students</p>
                  </div>
                  <div className="text-right">
                    <p className="text-label-sm text-[#74777f] uppercase tracking-tight">Center Code</p>
                    <p className="font-label-md text-[#8aa4cf]">{center.code}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: INVIGILATORS */}
      <section className="pt-md">
        <div className="flex justify-between items-center mb-sm">
          <h2 className="font-h2 text-h2 text-[#022448]">Invigilators</h2>
          <button 
            onClick={() => setIsAddInvigilatorOpen(true)}
            className="flex items-center gap-xs px-md py-base border border-[#022448] text-[#022448] font-label-md rounded-lg hover:bg-[#adc8f5]/10 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" data-icon="person_add">person_add</span>
            Add Invigilator
          </button>
        </div>
        
        <div className="bg-white rounded-xl border border-[#c4c6cf] shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#eef4fc]">
                <tr className="text-label-sm text-[#74777f] uppercase tracking-wider">
                  <th className="px-md py-sm font-label-md">Name</th>
                  <th className="px-md py-sm font-label-md">Email</th>
                  <th className="px-md py-sm font-label-md">Assigned Center</th>
                  <th className="px-md py-sm font-label-md text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c4c6cf]">
                {invigilators.map(invigilator => (
                  <tr key={invigilator.id} className="hover:bg-[#f6f9ff] transition-colors">
                    <td className="px-md py-md font-label-md text-[#022448]">{invigilator.name}</td>
                    <td className="px-md py-md text-body-sm">{invigilator.email}</td>
                    <td className="px-md py-md text-body-sm">{invigilator.assigned_center?.name || '—'}</td>
                    <td className="px-md py-md text-right space-x-base">
                      <button onClick={() => handleInvigilatorDelete(invigilator.id)} className="text-[#ba1a1a]/70 hover:text-[#ba1a1a]"><span className="material-symbols-outlined" data-icon="delete">delete</span></button>
                    </td>
                  </tr>
                ))}
                {invigilators.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-md py-md text-center text-[#74777f]">No invigilators assigned yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Overlay & MODAL: Add Invigilator */}
      {isAddInvigilatorOpen && (
        <>
          <div 
            className="fixed inset-0 bg-[#022448]/20 backdrop-blur-sm z-[100] flex items-center justify-center p-md transition-opacity duration-300"
            onClick={() => setIsAddInvigilatorOpen(false)}
          ></div>
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-xl border border-[#c4c6cf] shadow-xl z-[110] overflow-hidden animate-slide-up">
            <div className="bg-[#022448] p-md flex justify-between items-center text-white">
              <h3 className="font-h3 text-h3">Add Invigilator</h3>
              <button 
                onClick={() => setIsAddInvigilatorOpen(false)}
                className="hover:bg-white/10 p-base rounded-full transition-colors"
              >
                <span className="material-symbols-outlined" data-icon="close">close</span>
              </button>
            </div>
            
            <form className="p-md space-y-sm" onSubmit={handleInvigilatorSubmit}>
              <div>
                <label className="block text-label-md text-[#022448] mb-base">Full Name</label>
                <input required name="name" value={invigilatorFormData.name} onChange={handleInvigilatorChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] focus:border-[#022448] outline-none transition-all" placeholder="e.g. John Doe" type="text" />
              </div>
              
              <div className="grid grid-cols-2 gap-sm">
                <div>
                  <label className="block text-label-md text-[#022448] mb-base">Email</label>
                  <input required name="email" value={invigilatorFormData.email} onChange={handleInvigilatorChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none" placeholder="john@example.com" type="email" />
                </div>
                <div>
                  <label className="block text-label-md text-[#022448] mb-base">Phone</label>
                  <input required name="phone" value={invigilatorFormData.phone} onChange={handleInvigilatorChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none" placeholder="+91 9876543210" type="tel" />
                </div>
              </div>
              
              <div>
                <label className="block text-label-md text-[#022448] mb-base">Assign Center</label>
                <select required name="assigned_center_id" value={invigilatorFormData.assigned_center_id} onChange={handleInvigilatorChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none">
                  <option value="">Select Center</option>
                  {centers.map(center => (
                    <option key={center.id} value={center.id}>{center.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="bg-[#eef4fc] p-sm rounded-lg flex gap-sm border border-[#8aa4cf]/20">
                <span className="material-symbols-outlined text-[#8aa4cf]" data-icon="info">info</span>
                <p className="text-body-sm text-[#022448]">A temporary password will be emailed to the invigilator for their first login.</p>
              </div>
              
              <div className="flex items-center justify-between pt-sm">
                <button 
                  onClick={() => setIsAddInvigilatorOpen(false)}
                  className="text-[#5c5e62] font-label-md hover:text-[#022448] transition-colors" 
                  type="button"
                >
                  Cancel
                </button>
                <button className="bg-[#022448] text-white px-lg py-base font-label-md rounded-lg hover:opacity-90 transition-opacity" type="submit">
                  Save Invigilator
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Add Center Modal */}
      {isAddCenterOpen && (
        <>
          <div 
            className="fixed inset-0 bg-[#022448]/20 backdrop-blur-sm z-[100] flex items-center justify-center p-md transition-opacity duration-300"
            onClick={() => setIsAddCenterOpen(false)}
          ></div>
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-xl border border-[#c4c6cf] shadow-xl z-[110] overflow-hidden animate-slide-up">
            <div className="bg-[#022448] p-md flex justify-between items-center text-white">
              <h3 className="font-h3 text-h3">Add Center</h3>
              <button 
                onClick={() => setIsAddCenterOpen(false)}
                className="hover:bg-white/10 p-base rounded-full transition-colors"
              >
                <span className="material-symbols-outlined" data-icon="close">close</span>
              </button>
            </div>
            
            <form className="p-md space-y-sm" onSubmit={handleCenterSubmit}>
              <div>
                <label className="block text-label-md text-[#022448] mb-base">Center Name</label>
                <input name="name" value={centerFormData.name} onChange={handleCenterChange} required className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="e.g. Modern College" type="text" />
              </div>

              <div>
                <label className="block text-label-md text-[#022448] mb-base">Center Code</label>
                <input name="code" value={centerFormData.code} onChange={handleCenterChange} required className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="e.g. MOD01" type="text" />
              </div>
              
              <div>
                <label className="block text-label-md text-[#022448] mb-base">Full Address</label>
                <input name="address" value={centerFormData.address} onChange={handleCenterChange} required className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="e.g. Pune, 411005" type="text" />
              </div>

              <div>
                <label className="block text-label-md text-[#022448] mb-base">Capacity</label>
                <input name="capacity" value={centerFormData.capacity} onChange={handleCenterChange} required className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="Number of students" type="number" />
              </div>

              <div>
                <label className="block text-label-md text-[#022448] mb-base">Contact Info (Optional)</label>
                <input name="contact_info" value={centerFormData.contact_info} onChange={handleCenterChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="Phone or Email" type="text" />
              </div>
              
              <div className="flex items-center justify-between pt-sm">
                <button 
                  onClick={() => setIsAddCenterOpen(false)}
                  className="text-[#5c5e62] font-label-md hover:text-[#022448] transition-colors" 
                  type="button"
                >
                  Cancel
                </button>
                <button className="bg-[#022448] text-white px-lg py-base font-label-md rounded-lg hover:opacity-90 transition-opacity" type="submit">
                  Save Center
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Edit Center Modal */}
      {isEditCenterOpen && (
        <>
          <div 
            className="fixed inset-0 bg-[#022448]/20 backdrop-blur-sm z-[100] flex items-center justify-center p-md transition-opacity duration-300"
            onClick={() => setIsEditCenterOpen(false)}
          ></div>
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-xl border border-[#c4c6cf] shadow-xl z-[110] overflow-hidden animate-slide-up">
            <div className="bg-[#022448] p-md flex justify-between items-center text-white">
              <h3 className="font-h3 text-h3">Edit Center</h3>
              <button 
                onClick={() => setIsEditCenterOpen(false)}
                className="hover:bg-white/10 p-base rounded-full transition-colors"
              >
                <span className="material-symbols-outlined" data-icon="close">close</span>
              </button>
            </div>
            
            <form className="p-md space-y-sm" onSubmit={handleEditCenterSubmit}>
              <div>
                <label className="block text-label-md text-[#022448] mb-base">Center Name</label>
                <input name="name" value={editCenterFormData.name} onChange={handleEditCenterChange} required className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="e.g. Modern College" type="text" />
              </div>

              <div>
                <label className="block text-label-md text-[#022448] mb-base">Center Code</label>
                <input name="code" value={editCenterFormData.code} onChange={handleEditCenterChange} required className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="e.g. MOD01" type="text" />
              </div>
              
              <div>
                <label className="block text-label-md text-[#022448] mb-base">Full Address</label>
                <input name="address" value={editCenterFormData.address} onChange={handleEditCenterChange} required className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="e.g. Pune, 411005" type="text" />
              </div>

              <div>
                <label className="block text-label-md text-[#022448] mb-base">Capacity</label>
                <input name="capacity" value={editCenterFormData.capacity} onChange={handleEditCenterChange} required className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="Number of students" type="number" />
              </div>

              <div>
                <label className="block text-label-md text-[#022448] mb-base">Contact Info (Optional)</label>
                <input name="contact_info" value={editCenterFormData.contact_info || ''} onChange={handleEditCenterChange} className="w-full border border-[#c4c6cf] rounded-lg px-sm py-base focus:ring-2 focus:ring-[#022448] outline-none transition-all" placeholder="Phone or Email" type="text" />
              </div>
              
              <div className="flex items-center justify-between pt-sm">
                <button 
                  onClick={() => setIsEditCenterOpen(false)}
                  className="text-[#5c5e62] font-label-md hover:text-[#022448] transition-colors" 
                  type="button"
                >
                  Cancel
                </button>
                <button className="bg-[#022448] text-white px-lg py-base font-label-md rounded-lg hover:opacity-90 transition-opacity" type="submit">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
