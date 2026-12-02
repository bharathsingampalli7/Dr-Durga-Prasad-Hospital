import API_BASE_URL from '../api';
import React, { useState } from 'react';
import { Doctor, PresenceStatus } from '../types';
import { User, Plus, Edit, Trash2 } from './Icons';

interface DoctorAdminPanelProps {
  doctors: Doctor[];
  token: string;
  onRefresh: () => void;
  showMessage: (text: string, type: 'success' | 'error') => void;
}

export const DoctorAdminPanel: React.FC<DoctorAdminPanelProps> = ({
  doctors,
  token,
  onRefresh,
  showMessage,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [selectedDoctorForSchedule, setSelectedDoctorForSchedule] = useState<Doctor | null>(null);
  const [selectedDoctorForPresence, setSelectedDoctorForPresence] = useState<Doctor | null>(null);
  const [selectedDoctorForLeave, setSelectedDoctorForLeave] = useState<Doctor | null>(null);

  // New Doctor Form State
  const [newDoctor, setNewDoctor] = useState({
    fullName: '',
    speciality: 'General Medicine',
    qualifications: '',
    description: '',
    photographUrl: '',
    presenceStatus: 'NOT_CONFIRMED' as PresenceStatus,
    presenceNotes: '',
    active: true,
  });

  // Edit Doctor Form State
  const [editForm, setEditForm] = useState({
    fullName: '',
    speciality: 'General Medicine',
    qualifications: '',
    description: '',
    photographUrl: '',
    presenceStatus: 'NOT_CONFIRMED' as PresenceStatus,
    presenceNotes: '',
    active: true,
  });

  // Schedule Form State
  const [newSchedule, setNewSchedule] = useState({
    dayOfWeek: 'MONDAY',
    sessionName: 'Morning Consultation',
    startTime: '09:00',
    endTime: '12:00',
    roomOrCabin: 'OPD Room 1',
  });

  // Presence Form State
  const [presenceUpdate, setPresenceUpdate] = useState({
    presenceStatus: 'AVAILABLE_NOW' as PresenceStatus,
    notes: '',
  });

  // Leave Form State
  const [leaveData, setLeaveData] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    reason: 'Medical Leave',
  });

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/doctors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newDoctor),
      });

      if (res.ok) {
        showMessage('Doctor profile created successfully', 'success');
        setShowCreateModal(false);
        setNewDoctor({
          fullName: '',
          speciality: 'General Medicine',
          qualifications: '',
          description: '',
          photographUrl: '',
          presenceStatus: 'NOT_CONFIRMED',
          presenceNotes: '',
          active: true,
        });
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to create doctor profile', 'error');
      }
    } catch {
      showMessage('Network error during doctor creation', 'error');
    }
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorForSchedule) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/doctors/${selectedDoctorForSchedule.id}/schedules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          dayOfWeek: newSchedule.dayOfWeek,
          sessionName: newSchedule.sessionName,
          startTime: newSchedule.startTime + ':00',
          endTime: newSchedule.endTime + ':00',
          roomOrCabin: newSchedule.roomOrCabin,
          active: true,
        }),
      });

      if (res.ok) {
        showMessage('Consultation schedule added without conflicts', 'success');
        onRefresh();
        setSelectedDoctorForSchedule(null);
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Schedule overlap conflict detected', 'error');
      }
    } catch {
      showMessage('Network error adding schedule', 'error');
    }
  };

  const formatTime12H = (timeStr: string) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1] || '00';
    if (isNaN(hours)) return timeStr;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!confirm('Are you sure you want to remove this consultation schedule?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/doctors/schedules/${scheduleId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showMessage('Consultation schedule removed successfully', 'success');
        if (selectedDoctorForSchedule) {
          setSelectedDoctorForSchedule({
            ...selectedDoctorForSchedule,
            schedules: selectedDoctorForSchedule.schedules?.filter((s) => s.id !== scheduleId) || [],
          });
        }
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to remove schedule', 'error');
      }
    } catch {
      showMessage('Network error removing schedule', 'error');
    }
  };

  const handleUpdatePresence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorForPresence) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/doctors/${selectedDoctorForPresence.id}/presence`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(presenceUpdate),
      });

      if (res.ok) {
        showMessage('Doctor presence updated successfully', 'success');
        onRefresh();
        setSelectedDoctorForPresence(null);
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to update presence', 'error');
      }
    } catch {
      showMessage('Network error updating presence', 'error');
    }
  };

  const handleMarkLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorForLeave) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/doctors/${selectedDoctorForLeave.id}/leaves`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(leaveData),
      });

      if (res.ok) {
        showMessage('Leave recorded and presence adjusted', 'success');
        onRefresh();
        setSelectedDoctorForLeave(null);
      } else {
        showMessage('Failed to record doctor leave', 'error');
      }
    } catch {
      showMessage('Network error recording leave', 'error');
    }
  };

  const handleUpdateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoctor) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/doctors/${editingDoctor.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      });

      if (res.ok) {
        showMessage('Doctor profile updated successfully', 'success');
        setEditingDoctor(null);
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to update doctor profile', 'error');
      }
    } catch {
      showMessage('Network error during doctor update', 'error');
    }
  };

  const handleDeleteDoctor = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete Dr. ${name}?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/doctors/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showMessage('Doctor profile deleted successfully', 'success');
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to delete doctor', 'error');
      }
    } catch {
      showMessage('Network error deleting doctor', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
        <div>
          <h3 className="text-lg font-bold text-navy-900">Medical Specialists & Doctor Roster</h3>
          <p className="text-xs text-slate-500">Manage doctor credentials, presence, schedules, and leaves</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      {/* Doctor Cards */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">Doctor</th>
              <th className="p-3">Speciality</th>
              <th className="p-3">Qualifications</th>
              <th className="p-3">Presence Status</th>
              <th className="p-3">Schedules</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {doctors.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-400">
                  No doctor profiles onboarded yet. Click "Add Doctor" above to configure clinical staff.
                </td>
              </tr>
            ) : (
              doctors.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-semibold text-navy-900">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div>{doc.fullName}</div>
                        <span className={`text-[10px] ${doc.active ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {doc.active ? 'Active Profile' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-medium text-teal-700">{doc.speciality}</td>
                  <td className="p-3 text-slate-600">{doc.qualifications}</td>
                  <td className="p-3">
                    <button
                      onClick={() => {
                        setSelectedDoctorForPresence(doc);
                        setPresenceUpdate({ presenceStatus: doc.presenceStatus, notes: doc.presenceNotes || '' });
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-semibold border hover:opacity-80 transition bg-slate-100 text-slate-700"
                    >
                      {doc.presenceStatus} ✏️
                    </button>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => setSelectedDoctorForSchedule(doc)}
                      className="text-xs text-teal-700 font-semibold underline hover:text-teal-900"
                    >
                      Configure ({doc.schedules?.length || 0} sessions)
                    </button>
                  </td>
                  <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setEditingDoctor(doc);
                        setEditForm({
                          fullName: doc.fullName,
                          speciality: doc.speciality,
                          qualifications: doc.qualifications,
                          description: doc.description || '',
                          photographUrl: doc.photographUrl || '',
                          presenceStatus: doc.presenceStatus,
                          presenceNotes: doc.presenceNotes || '',
                          active: doc.active,
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-teal-50 text-teal-700 border border-teal-200 rounded hover:bg-teal-100 font-medium"
                      title="Edit Doctor Details"
                    >
                      <Edit className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => setSelectedDoctorForLeave(doc)}
                      className="px-2 py-1 text-[11px] bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                    >
                      Leave
                    </button>
                    <button
                      onClick={() => handleDeleteDoctor(doc.id, doc.fullName)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 font-medium"
                      title="Permanently Delete Doctor Profile"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Create Doctor */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-base font-bold text-navy-900">Add Doctor Profile</h4>
            <form onSubmit={handleCreateDoctor} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Full Name (with Dr. prefix)</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Rajesh Sharma"
                  value={newDoctor.fullName}
                  onChange={(e) => setNewDoctor({ ...newDoctor, fullName: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Speciality</label>
                  <input
                    type="text"
                    placeholder="e.g. Cardiology"
                    value={newDoctor.speciality}
                    onChange={(e) => setNewDoctor({ ...newDoctor, speciality: e.target.value })}
                    required
                    className="w-full px-3 py-2 border rounded border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Qualifications</label>
                  <input
                    type="text"
                    placeholder="e.g. MBBS, MD, DM"
                    value={newDoctor.qualifications}
                    onChange={(e) => setNewDoctor({ ...newDoctor, qualifications: e.target.value })}
                    required
                    className="w-full px-3 py-2 border rounded border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">Description / Clinical Focus</label>
                <textarea
                  rows={2}
                  placeholder="Clinical experience, background, special focus..."
                  value={newDoctor.description}
                  onChange={(e) => setNewDoctor({ ...newDoctor, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Initial Presence Status</label>
                <select
                  value={newDoctor.presenceStatus}
                  onChange={(e) => setNewDoctor({ ...newDoctor, presenceStatus: e.target.value as PresenceStatus })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                >
                  <option value="NOT_CONFIRMED">NOT_CONFIRMED (Default)</option>
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="AVAILABLE_NOW">AVAILABLE_NOW</option>
                  <option value="UNAVAILABLE">UNAVAILABLE</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border rounded text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded font-semibold">
                  Save Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Schedule Management */}
      {selectedDoctorForSchedule && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h4 className="text-base font-bold text-navy-900">
              Configure Schedules: {selectedDoctorForSchedule.fullName}
            </h4>

            {/* List Existing Schedules with Remove Option */}
            <div className="space-y-2">
              <span className="font-bold text-slate-700 text-xs block">Active Consultation Sessions:</span>
              {(!selectedDoctorForSchedule.schedules || selectedDoctorForSchedule.schedules.length === 0) ? (
                <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded border text-center">
                  No consultation sessions configured yet for this doctor.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {selectedDoctorForSchedule.schedules.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between text-xs bg-slate-50 border border-slate-200 p-2.5 rounded-lg"
                    >
                      <div>
                        <div className="font-bold text-navy-900 flex items-center gap-2">
                          <span className="text-teal-700">{s.dayOfWeek}</span>
                          <span className="text-slate-400">•</span>
                          <span>{s.sessionName || 'Consultation'}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {formatTime12H(s.startTime)} – {formatTime12H(s.endTime)}
                          {s.roomOrCabin && <span className="ml-2 text-slate-600 font-sans">({s.roomOrCabin})</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSchedule(s.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 font-medium"
                        title="Remove Schedule Session"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleAddSchedule} className="space-y-3 text-xs bg-slate-50 p-3 rounded-lg border">
              <span className="font-bold text-slate-700 block">Add New Consultation Session (No Overlaps)</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1 text-[11px]">Day of Week</label>
                  <select
                    value={newSchedule.dayOfWeek}
                    onChange={(e) => setNewSchedule({ ...newSchedule, dayOfWeek: e.target.value })}
                    className="w-full px-2 py-1.5 border rounded"
                  >
                    {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-[11px]">Session Name</label>
                  <input
                    type="text"
                    value={newSchedule.sessionName}
                    onChange={(e) => setNewSchedule({ ...newSchedule, sessionName: e.target.value })}
                    className="w-full px-2 py-1.5 border rounded"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block mb-1 text-[11px]">Start Time ({formatTime12H(newSchedule.startTime)})</label>
                  <input
                    type="time"
                    value={newSchedule.startTime}
                    onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                    required
                    className="w-full px-2 py-1.5 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px]">End Time ({formatTime12H(newSchedule.endTime)})</label>
                  <input
                    type="time"
                    value={newSchedule.endTime}
                    onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                    required
                    className="w-full px-2 py-1.5 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px]">Room/Cabin</label>
                  <input
                    type="text"
                    value={newSchedule.roomOrCabin}
                    onChange={(e) => setNewSchedule({ ...newSchedule, roomOrCabin: e.target.value })}
                    className="w-full px-2 py-1.5 border rounded"
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-1.5 bg-teal-600 text-white font-semibold rounded mt-2">
                Add Session (Validates Overlaps)
              </button>
            </form>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDoctorForSchedule(null)}
                className="px-4 py-2 border rounded text-xs text-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Update Presence */}
      {selectedDoctorForPresence && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-sm font-bold text-navy-900">
              Update Presence: {selectedDoctorForPresence.fullName}
            </h4>
            <form onSubmit={handleUpdatePresence} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Status</label>
                <select
                  value={presenceUpdate.presenceStatus}
                  onChange={(e) => setPresenceUpdate({ ...presenceUpdate, presenceStatus: e.target.value as PresenceStatus })}
                  className="w-full px-3 py-2 border rounded"
                >
                  <option value="AVAILABLE_NOW">AVAILABLE_NOW</option>
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="UNAVAILABLE">UNAVAILABLE</option>
                  <option value="ON_LEAVE">ON_LEAVE</option>
                  <option value="NOT_CONFIRMED">NOT_CONFIRMED</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Notes (e.g. cabin, ETA)</label>
                <input
                  type="text"
                  value={presenceUpdate.notes}
                  onChange={(e) => setPresenceUpdate({ ...presenceUpdate, notes: e.target.value })}
                  placeholder="e.g. Available at OPD-1"
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDoctorForPresence(null)}
                  className="px-3 py-1.5 border rounded text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-3 py-1.5 bg-teal-600 text-white rounded font-semibold">
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Doctor Profile */}
      {editingDoctor && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-base font-bold text-navy-900">Edit Doctor Profile</h4>
            <form onSubmit={handleUpdateDoctor} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Full Name (with Dr. prefix)</label>
                <input
                  type="text"
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Speciality</label>
                  <input
                    type="text"
                    value={editForm.speciality}
                    onChange={(e) => setEditForm({ ...editForm, speciality: e.target.value })}
                    required
                    className="w-full px-3 py-2 border rounded border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Qualifications</label>
                  <input
                    type="text"
                    value={editForm.qualifications}
                    onChange={(e) => setEditForm({ ...editForm, qualifications: e.target.value })}
                    required
                    className="w-full px-3 py-2 border rounded border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">Photograph (Upload File or URL)</label>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <label className="cursor-pointer px-3 py-1.5 bg-teal-50 text-teal-700 border border-teal-200 rounded hover:bg-teal-100 font-semibold text-xs">
                    Upload Photo (.jpg / .png)
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const img = new Image();
                          img.onload = () => {
                            const max = 300;
                            const scale = Math.min(1, max / Math.max(img.width, img.height));
                            const canvas = document.createElement('canvas');
                            canvas.width = Math.round(img.width * scale);
                            canvas.height = Math.round(img.height * scale);
                            const ctx = canvas.getContext('2d');
                            if (ctx) {
                              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                              const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
                              setEditForm((prev) => ({ ...prev, photographUrl: dataUrl }));
                            }
                          };
                          img.src = String(ev.target?.result || '');
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {editForm.photographUrl && (
                    <img
                      src={editForm.photographUrl}
                      alt="Preview"
                      className="w-10 h-10 rounded-full object-cover border border-slate-300"
                    />
                  )}
                </div>
                <input
                  type="text"
                  value={editForm.photographUrl}
                  onChange={(e) => setEditForm({ ...editForm, photographUrl: e.target.value })}
                  placeholder="https://... or upload a photo above"
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Professional Bio / Description</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Presence Status</label>
                  <select
                    value={editForm.presenceStatus}
                    onChange={(e) => setEditForm({ ...editForm, presenceStatus: e.target.value as PresenceStatus })}
                    className="w-full px-3 py-2 border rounded border-slate-300"
                  >
                    <option value="AVAILABLE_NOW">AVAILABLE_NOW</option>
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="UNAVAILABLE">UNAVAILABLE</option>
                    <option value="ON_LEAVE">ON_LEAVE</option>
                    <option value="NOT_CONFIRMED">NOT_CONFIRMED</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Profile Active Status</label>
                  <select
                    value={editForm.active ? 'true' : 'false'}
                    onChange={(e) => setEditForm({ ...editForm, active: e.target.value === 'true' })}
                    className="w-full px-3 py-2 border rounded border-slate-300"
                  >
                    <option value="true">Active (Visible)</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingDoctor(null)}
                  className="px-4 py-2 border rounded text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Mark Leave */}
      {selectedDoctorForLeave && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-sm font-bold text-navy-900">
              Mark Leave: {selectedDoctorForLeave.fullName}
            </h4>
            <form onSubmit={handleMarkLeave} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Start Date</label>
                <input
                  type="date"
                  value={leaveData.startDate}
                  onChange={(e) => setLeaveData({ ...leaveData, startDate: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">End Date</label>
                <input
                  type="date"
                  value={leaveData.endDate}
                  onChange={(e) => setLeaveData({ ...leaveData, endDate: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Reason</label>
                <input
                  type="text"
                  value={leaveData.reason}
                  onChange={(e) => setLeaveData({ ...leaveData, reason: e.target.value })}
                  placeholder="e.g. Annual leave, conference"
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDoctorForLeave(null)}
                  className="px-3 py-1.5 border rounded text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-3 py-1.5 bg-teal-600 text-white rounded font-semibold">
                  Save Leave
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
