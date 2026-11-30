import React, { useState } from 'react';
import { Ward, Bed, BedAssignment, BedStatus } from '../types';
import { Plus, Edit, Trash2 } from './Icons';

interface WardAndBedAdminPanelProps {
  wards: Ward[];
  beds: Bed[];
  assignments: BedAssignment[];
  token: string;
  onRefresh: () => void;
  showMessage: (text: string, type: 'success' | 'error') => void;
}

export const WardAndBedAdminPanel: React.FC<WardAndBedAdminPanelProps> = ({
  wards,
  beds,
  assignments,
  token,
  onRefresh,
  showMessage,
}) => {
  const [subView, setSubView] = useState<'beds' | 'wards' | 'admissions'>('beds');
  const [selectedWardFilter, setSelectedWardFilter] = useState<string>('all');

  // Modals
  const [showCreateWardModal, setShowCreateWardModal] = useState(false);
  const [showCreateBedModal, setShowCreateBedModal] = useState(false);
  const [editingWard, setEditingWard] = useState<Ward | null>(null);
  const [editingBed, setEditingBed] = useState<Bed | null>(null);
  const [admittingBed, setAdmittingBed] = useState<Bed | null>(null);
  const [updatingStatusBed, setUpdatingStatusBed] = useState<Bed | null>(null);
  const [dischargingAssignment, setDischargingAssignment] = useState<BedAssignment | null>(null);

  // Form States
  const [newWard, setNewWard] = useState({
    wardName: '',
    wardType: 'General Ward',
    floorOrLocation: 'Ground Floor',
    description: '',
  });

  const [editWardForm, setEditWardForm] = useState({
    wardName: '',
    wardType: 'General Ward',
    floorOrLocation: 'Ground Floor',
    description: '',
    active: true,
  });

  const [newBed, setNewBed] = useState({
    wardId: wards.length > 0 ? wards[0].id : 0,
    bedNumber: '',
    bedCategory: 'Standard Bed',
    status: 'AVAILABLE' as BedStatus,
    notes: '',
  });

  const [editBedForm, setEditBedForm] = useState({
    wardId: 0,
    bedNumber: '',
    bedCategory: 'Standard Bed',
    status: 'AVAILABLE' as BedStatus,
    notes: '',
    active: true,
  });

  const [admitForm, setAdmitForm] = useState({
    patientIdentifier: '',
    patientName: '',
    contactNumber: '',
    notes: '',
  });

  const [statusForm, setStatusForm] = useState({
    status: 'AVAILABLE' as BedStatus,
    notes: '',
  });

  const [dischargeForm, setDischargeForm] = useState({
    notes: 'Discharged as scheduled',
  });

  const wardCategories = [
    'General Ward',
    'Private Ward',
    'Semi-Private Ward',
    'ICU',
    'NICU',
    'PICU',
    'Emergency Observation',
    'Other',
  ];

  const [isCustomCategoryNewWard, setIsCustomCategoryNewWard] = useState(false);
  const [isCustomCategoryEditWard, setIsCustomCategoryEditWard] = useState(false);

  // ================= ACTION HANDLERS =================
  const handleCreateWard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8080/api/admin/wards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newWard),
      });

      if (res.ok) {
        showMessage('Ward unit created successfully', 'success');
        setShowCreateWardModal(false);
        setNewWard({
          wardName: '',
          wardType: 'General Ward',
          floorOrLocation: 'Ground Floor',
          description: '',
        });
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to create ward', 'error');
      }
    } catch {
      showMessage('Network error during ward creation', 'error');
    }
  };

  const handleUpdateWard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWard) return;
    try {
      const res = await fetch(`http://localhost:8080/api/admin/wards/${editingWard.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editWardForm),
      });

      if (res.ok) {
        showMessage('Ward updated successfully', 'success');
        setEditingWard(null);
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to update ward', 'error');
      }
    } catch {
      showMessage('Network error updating ward', 'error');
    }
  };

  const handleDeleteWard = async (wardId: number, wardName: string) => {
    if (!confirm(`Are you sure you want to delete Ward '${wardName}'? All unoccupied beds in this ward will also be removed.`)) return;
    try {
      const res = await fetch(`http://localhost:8080/api/admin/wards/${wardId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        showMessage('Ward and associated beds deleted successfully', 'success');
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to delete ward. Ensure no active patient admissions exist.', 'error');
      }
    } catch {
      showMessage('Network error deleting ward', 'error');
    }
  };

  const handleCreateBed = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveWardId = newBed.wardId || (wards.length > 0 ? wards[0].id : 0);
    if (!effectiveWardId) {
      showMessage('Please select or configure a ward first', 'error');
      return;
    }

    try {
      const res = await fetch('http://localhost:8080/api/admin/beds', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...newBed, wardId: effectiveWardId }),
      });

      if (res.ok) {
        showMessage('Bed added successfully without duplicate numbers', 'success');
        setShowCreateBedModal(false);
        setNewBed({
          wardId: effectiveWardId,
          bedNumber: '',
          bedCategory: 'Standard Bed',
          status: 'AVAILABLE',
          notes: '',
        });
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to add bed. Check for duplicate bed number.', 'error');
      }
    } catch {
      showMessage('Network error during bed creation', 'error');
    }
  };

  const handleUpdateBed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBed) return;
    try {
      const res = await fetch(`http://localhost:8080/api/admin/beds/${editingBed.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editBedForm),
      });

      if (res.ok) {
        showMessage('Bed details updated successfully', 'success');
        setEditingBed(null);
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to update bed', 'error');
      }
    } catch {
      showMessage('Network error updating bed', 'error');
    }
  };

  const handleDeleteBed = async (bedId: number, bedNumber: string) => {
    if (!confirm(`Are you sure you want to permanently delete Bed ${bedNumber}?`)) return;
    try {
      const res = await fetch(`http://localhost:8080/api/admin/beds/${bedId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        showMessage(`Bed ${bedNumber} deleted successfully`, 'success');
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to delete bed. Discharge active patient first.', 'error');
      }
    } catch {
      showMessage('Network error deleting bed', 'error');
    }
  };

  const handleUpdateBedStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingStatusBed) return;

    try {
      const res = await fetch(`http://localhost:8080/api/admin/beds/${updatingStatusBed.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(statusForm),
      });

      if (res.ok) {
        showMessage('Bed status updated successfully', 'success');
        setUpdatingStatusBed(null);
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Failed to update bed status', 'error');
      }
    } catch {
      showMessage('Network error updating bed status', 'error');
    }
  };

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admittingBed) return;

    try {
      const res = await fetch('http://localhost:8080/api/admin/beds/admissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bedId: admittingBed.id,
          patientIdentifier: admitForm.patientIdentifier,
          patientName: admitForm.patientName,
          contactNumber: admitForm.contactNumber,
          notes: admitForm.notes,
        }),
      });

      if (res.ok) {
        showMessage('Patient admission recorded. Bed marked OCCUPIED.', 'success');
        setAdmittingBed(null);
        setAdmitForm({ patientIdentifier: '', patientName: '', contactNumber: '', notes: '' });
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Admission failed. Ensure bed is AVAILABLE.', 'error');
      }
    } catch {
      showMessage('Network error during patient admission', 'error');
    }
  };

  const handleDischarge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dischargingAssignment) return;

    try {
      const res = await fetch(`http://localhost:8080/api/admin/beds/assignments/${dischargingAssignment.id}/discharge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dischargeForm),
      });

      if (res.ok) {
        showMessage('Patient discharged successfully. Bed restored to AVAILABLE.', 'success');
        setDischargingAssignment(null);
        onRefresh();
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.message || 'Discharge failed', 'error');
      }
    } catch {
      showMessage('Network error during discharge', 'error');
    }
  };

  // Filtered beds
  const displayedBeds = beds.filter((b) => {
    if (selectedWardFilter === 'all') return true;
    return b.wardId === parseInt(selectedWardFilter);
  });

  const getStatusBadge = (status: BedStatus) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'OCCUPIED':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'RESERVED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'MAINTENANCE':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'OUT_OF_SERVICE':
        return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex flex-wrap justify-between items-center bg-white p-4 rounded-xl border border-slate-200 gap-4">
        <div className="flex space-x-2">
          <button
            onClick={() => setSubView('beds')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              subView === 'beds' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Individual Beds ({beds.length})
          </button>
          <button
            onClick={() => setSubView('wards')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              subView === 'wards' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Configured Wards ({wards.length})
          </button>
          <button
            onClick={() => setSubView('admissions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              subView === 'admissions' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Admission & Discharge History
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreateWardModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" /> New Ward
          </button>
          <button
            onClick={() => setShowCreateBedModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Individual Bed
          </button>
        </div>
      </div>

      {/* ================= SUBVIEW: INDIVIDUAL BEDS ================= */}
      {subView === 'beds' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs bg-white p-3 rounded-lg border border-slate-200">
            <span className="font-semibold text-slate-700">Filter by Ward:</span>
            <select
              value={selectedWardFilter}
              onChange={(e) => setSelectedWardFilter(e.target.value)}
              className="px-2.5 py-1 border border-slate-300 rounded text-xs"
            >
              <option value="all">All Wards ({beds.length} beds)</option>
              {wards.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.wardName} ({w.totalBeds} beds)
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="p-3">Bed Number</th>
                  <th className="p-3">Ward</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Current Status</th>
                  <th className="p-3">Admission Ref</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedBeds.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">
                      No beds registered. Click "Add Individual Bed" to configure clinical bed numbers.
                    </td>
                  </tr>
                ) : (
                  displayedBeds.map((bed) => (
                    <tr key={bed.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-bold text-navy-900 font-mono">{bed.bedNumber}</td>
                      <td className="p-3 font-medium text-slate-800">
                        {bed.wardName} <span className="text-[10px] text-slate-400">({bed.wardType})</span>
                      </td>
                      <td className="p-3 text-teal-700 font-medium">{bed.bedCategory}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getStatusBadge(bed.status)}`}>
                          {bed.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-600">
                        {bed.currentAdmissionReference ? (
                          <span className="font-semibold text-amber-700">{bed.currentAdmissionReference}</span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="p-3 text-right space-x-2">
                        {bed.status === 'AVAILABLE' ? (
                          <button
                            onClick={() => {
                              setAdmittingBed(bed);
                              setAdmitForm({ patientIdentifier: '', patientName: '', contactNumber: '', notes: '' });
                            }}
                            className="px-2.5 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded text-[11px] font-semibold"
                          >
                            Admit Patient
                          </button>
                        ) : bed.status === 'OCCUPIED' ? (
                          <button
                            onClick={() => {
                              const activeAssign = assignments.find((a) => a.bedId === bed.id && a.status === 'ACTIVE');
                              if (activeAssign) {
                                setDischargingAssignment(activeAssign);
                              } else {
                                showMessage('Locating active admission record...', 'error');
                              }
                            }}
                            className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-semibold"
                          >
                            Discharge
                          </button>
                        ) : null}

                        <button
                          onClick={() => {
                            setUpdatingStatusBed(bed);
                            setStatusForm({ status: bed.status, notes: bed.notes || '' });
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px]"
                        >
                          Status
                        </button>

                        <button
                          onClick={() => {
                            setEditingBed(bed);
                            setEditBedForm({
                              wardId: bed.wardId,
                              bedNumber: bed.bedNumber,
                              bedCategory: bed.bedCategory,
                              status: bed.status,
                              notes: bed.notes || '',
                              active: bed.active,
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-teal-50 text-teal-700 border border-teal-200 rounded hover:bg-teal-100 font-medium"
                          title="Edit Bed Details"
                        >
                          <Edit className="w-3 h-3" /> Edit
                        </button>

                        <button
                          onClick={() => handleDeleteBed(bed.id, bed.bedNumber)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 font-medium"
                          title="Delete Bed"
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
        </div>
      )}

      {/* ================= SUBVIEW: WARDS ================= */}
      {subView === 'wards' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="p-3">Ward Name</th>
                <th className="p-3">Category / Type</th>
                <th className="p-3">Floor / Location</th>
                <th className="p-3 text-center">Total Beds</th>
                <th className="p-3 text-center">Available</th>
                <th className="p-3 text-center">Occupied</th>
                <th className="p-3 text-center">Maintenance</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {wards.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400">
                    No hospital wards configured yet. Click "New Ward" above.
                  </td>
                </tr>
              ) : (
                wards.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-bold text-navy-900">{w.wardName}</td>
                    <td className="p-3 font-semibold text-teal-700">{w.wardType}</td>
                    <td className="p-3 text-slate-500">{w.floorOrLocation || 'Main Block'}</td>
                    <td className="p-3 text-center font-bold">{w.totalBeds}</td>
                    <td className="p-3 text-center text-emerald-700 font-bold">{w.availableBeds}</td>
                    <td className="p-3 text-center text-amber-700 font-semibold">{w.occupiedBeds}</td>
                    <td className="p-3 text-center text-slate-500">{w.maintenanceBeds}</td>
                    <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setEditingWard(w);
                          setEditWardForm({
                            wardName: w.wardName,
                            wardType: w.wardType,
                            floorOrLocation: w.floorOrLocation || 'Ground Floor',
                            description: w.description || '',
                            active: w.active,
                          });
                          setIsCustomCategoryEditWard(!wardCategories.includes(w.wardType));
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-teal-50 text-teal-700 border border-teal-200 rounded hover:bg-teal-100 font-medium"
                        title="Edit Ward Details"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteWard(w.id, w.wardName)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 font-medium"
                        title="Delete Ward"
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
      )}

      {/* ================= SUBVIEW: ADMISSIONS & DISCHARGES ================= */}
      {subView === 'admissions' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="p-3">Admission ID</th>
                <th className="p-3">Ward & Bed</th>
                <th className="p-3">Patient (Internal)</th>
                <th className="p-3">Admission Time</th>
                <th className="p-3">Discharge Time</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">
                    No admission or discharge records logged yet.
                  </td>
                </tr>
              ) : (
                assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-mono font-bold text-navy-900">{a.patientIdentifier}</td>
                    <td className="p-3 font-medium text-slate-800">
                      {a.wardName} <span className="font-mono text-teal-700 font-bold">({a.bedNumber})</span>
                    </td>
                    <td className="p-3 text-slate-600">
                      <div>{a.patientName || 'Anonymous / Masked'}</div>
                      <div className="text-[10px] text-slate-400">{a.contactNumber || 'No contact phone'}</div>
                    </td>
                    <td className="p-3 text-slate-500 font-mono text-[11px]">
                      {new Date(a.admissionTimestamp).toLocaleString()}
                    </td>
                    <td className="p-3 text-slate-500 font-mono text-[11px]">
                      {a.dischargeTimestamp ? new Date(a.dischargeTimestamp).toLocaleString() : '—'}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        a.status === 'ACTIVE' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {a.status === 'ACTIVE' && (
                        <button
                          onClick={() => setDischargingAssignment(a)}
                          className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-semibold"
                        >
                          Discharge
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= MODAL: CREATE WARD ================= */}
      {showCreateWardModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-base font-bold text-navy-900">Configure Hospital Ward Unit</h4>
            <form onSubmit={handleCreateWard} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Ward Name</label>
                <input
                  type="text"
                  placeholder="e.g. Intensive Cardiac Care Unit (ICCU)"
                  value={newWard.wardName}
                  onChange={(e) => setNewWard({ ...newWard, wardName: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold block">Ward Category / Type</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomCategoryNewWard(!isCustomCategoryNewWard);
                      if (!isCustomCategoryNewWard) {
                        setNewWard({ ...newWard, wardType: '' });
                      } else {
                        setNewWard({ ...newWard, wardType: 'General Ward' });
                      }
                    }}
                    className="text-[11px] text-teal-600 hover:text-teal-800 underline font-medium"
                  >
                    {isCustomCategoryNewWard ? '← Pick from standard categories' : '+ Add custom category'}
                  </button>
                </div>
                {isCustomCategoryNewWard ? (
                  <input
                    type="text"
                    placeholder="Enter custom category / ward type (e.g. CCU, Dialysis Ward, Post-Op)"
                    value={newWard.wardType}
                    onChange={(e) => setNewWard({ ...newWard, wardType: e.target.value })}
                    required
                    className="w-full px-3 py-2 border rounded border-teal-400 bg-teal-50/20"
                  />
                ) : (
                  <select
                    value={newWard.wardType}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setIsCustomCategoryNewWard(true);
                        setNewWard({ ...newWard, wardType: '' });
                      } else {
                        setNewWard({ ...newWard, wardType: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border rounded border-slate-300"
                  >
                    {wardCategories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="__custom__">+ Enter Custom Category...</option>
                  </select>
                )}
              </div>
              <div>
                <label className="font-semibold block mb-1">Floor / Wing Location</label>
                <input
                  type="text"
                  placeholder="e.g. 1st Floor, East Wing"
                  value={newWard.floorOrLocation}
                  onChange={(e) => setNewWard({ ...newWard, floorOrLocation: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Unit medical equipment, nursing ratio, etc."
                  value={newWard.description}
                  onChange={(e) => setNewWard({ ...newWard, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateWardModal(false)}
                  className="px-4 py-2 border rounded text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded font-semibold">
                  Create Ward
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE BED ================= */}
      {showCreateBedModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-base font-bold text-navy-900">Add Individual Bed Unit</h4>
            <form onSubmit={handleCreateBed} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Assign to Ward</label>
                <select
                  value={newBed.wardId}
                  onChange={(e) => setNewBed({ ...newBed, wardId: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                >
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>{w.wardName} ({w.wardType})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Bed Number (Unique in Ward)</label>
                <input
                  type="text"
                  placeholder="e.g. BED-101, ICU-04, OB-02"
                  value={newBed.bedNumber}
                  onChange={(e) => setNewBed({ ...newBed, bedNumber: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Bed Category</label>
                <input
                  type="text"
                  placeholder="e.g. Standard, Ventilator-equipped, Critical"
                  value={newBed.bedCategory}
                  onChange={(e) => setNewBed({ ...newBed, bedCategory: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Initial Status</label>
                <select
                  value={newBed.status}
                  onChange={(e) => setNewBed({ ...newBed, status: e.target.value as BedStatus })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="RESERVED">RESERVED</option>
                  <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Oxygen port installed"
                  value={newBed.notes}
                  onChange={(e) => setNewBed({ ...newBed, notes: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateBedModal(false)}
                  className="px-4 py-2 border rounded text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded font-semibold">
                  Add Bed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADMIT PATIENT ================= */}
      {admittingBed && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-base font-bold text-navy-900">
              Patient Admission: Bed {admittingBed.bedNumber}
            </h4>
            <p className="text-xs text-slate-500">
              Ward: {admittingBed.wardName} ({admittingBed.bedCategory})
            </p>
            <form onSubmit={handleAdmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Patient Admission Identifier (Mandatory)</label>
                <input
                  type="text"
                  placeholder="e.g. ADM-2026-0042"
                  value={admitForm.patientIdentifier}
                  onChange={(e) => setAdmitForm({ ...admitForm, patientIdentifier: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Patient Full Name (Confidential / Internal)</label>
                <input
                  type="text"
                  placeholder="e.g. P. Venkateswara Rao"
                  value={admitForm.patientName}
                  onChange={(e) => setAdmitForm({ ...admitForm, patientName: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Contact Phone</label>
                <input
                  type="text"
                  placeholder="e.g. 9876543210"
                  value={admitForm.contactNumber}
                  onChange={(e) => setAdmitForm({ ...admitForm, contactNumber: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Clinical Notes</label>
                <textarea
                  rows={2}
                  placeholder="Admission diagnosis, attending consultant..."
                  value={admitForm.notes}
                  onChange={(e) => setAdmitForm({ ...admitForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdmittingBed(null)}
                  className="px-4 py-2 border rounded text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded font-semibold">
                  Confirm Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DISCHARGE PATIENT ================= */}
      {dischargingAssignment && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-sm font-bold text-navy-900">
              Confirm Discharge: {dischargingAssignment.patientIdentifier}
            </h4>
            <p className="text-xs text-slate-500">
              Bed {dischargingAssignment.bedNumber} ({dischargingAssignment.wardName}) will be restored to AVAILABLE.
            </p>
            <form onSubmit={handleDischarge} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Discharge Summary / Notes</label>
                <textarea
                  rows={3}
                  value={dischargeForm.notes}
                  onChange={(e) => setDischargeForm({ notes: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDischargingAssignment(null)}
                  className="px-3 py-1.5 border rounded text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-3 py-1.5 bg-amber-600 text-white rounded font-semibold">
                  Discharge Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: STATUS UPDATE ================= */}
      {updatingStatusBed && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-sm font-bold text-navy-900">
              Update Bed Status: {updatingStatusBed.bedNumber}
            </h4>
            <form onSubmit={handleUpdateBedStatus} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Status</label>
                <select
                  value={statusForm.status}
                  onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value as BedStatus })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="RESERVED">RESERVED</option>
                  <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Status Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Sanitization in progress"
                  value={statusForm.notes}
                  onChange={(e) => setStatusForm({ ...statusForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUpdatingStatusBed(null)}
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

      {/* ================= MODAL: EDIT WARD ================= */}
      {editingWard && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-base font-bold text-navy-900">Edit Ward Unit</h4>
            <form onSubmit={handleUpdateWard} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Ward Name</label>
                <input
                  type="text"
                  value={editWardForm.wardName}
                  onChange={(e) => setEditWardForm({ ...editWardForm, wardName: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold block">Category / Ward Type</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomCategoryEditWard(!isCustomCategoryEditWard);
                      if (!isCustomCategoryEditWard) {
                        setEditWardForm({ ...editWardForm, wardType: '' });
                      } else {
                        setEditWardForm({ ...editWardForm, wardType: 'General Ward' });
                      }
                    }}
                    className="text-[11px] text-teal-600 hover:text-teal-800 underline font-medium"
                  >
                    {isCustomCategoryEditWard ? '← Pick from standard categories' : '+ Add custom category'}
                  </button>
                </div>
                {isCustomCategoryEditWard ? (
                  <input
                    type="text"
                    placeholder="Enter custom category / ward type (e.g. CCU, Dialysis Ward, Post-Op)"
                    value={editWardForm.wardType}
                    onChange={(e) => setEditWardForm({ ...editWardForm, wardType: e.target.value })}
                    required
                    className="w-full px-3 py-2 border rounded border-teal-400 bg-teal-50/20"
                  />
                ) : (
                  <select
                    value={wardCategories.includes(editWardForm.wardType) ? editWardForm.wardType : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setIsCustomCategoryEditWard(true);
                      } else {
                        setEditWardForm({ ...editWardForm, wardType: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border rounded border-slate-300"
                  >
                    {wardCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    {!wardCategories.includes(editWardForm.wardType) && editWardForm.wardType && (
                      <option value={editWardForm.wardType}>{editWardForm.wardType} (Custom)</option>
                    )}
                    <option value="__custom__">+ Enter Custom Category...</option>
                  </select>
                )}
              </div>
              <div>
                <label className="font-semibold block mb-1">Floor / Wing Location</label>
                <input
                  type="text"
                  value={editWardForm.floorOrLocation}
                  onChange={(e) => setEditWardForm({ ...editWardForm, floorOrLocation: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Description / Clinical Focus</label>
                <textarea
                  rows={2}
                  value={editWardForm.description}
                  onChange={(e) => setEditWardForm({ ...editWardForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingWard(null)}
                  className="px-4 py-2 border rounded text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded font-semibold"
                >
                  Save Ward
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT BED ================= */}
      {editingBed && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h4 className="text-base font-bold text-navy-900">Edit Bed Details</h4>
            <form onSubmit={handleUpdateBed} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Assigned Ward</label>
                <select
                  value={editBedForm.wardId}
                  onChange={(e) => setEditBedForm({ ...editBedForm, wardId: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                >
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.wardName} ({w.wardType})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Bed Number / Identifier</label>
                <input
                  type="text"
                  value={editBedForm.bedNumber}
                  onChange={(e) => setEditBedForm({ ...editBedForm, bedNumber: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Bed Category</label>
                <input
                  type="text"
                  value={editBedForm.bedCategory}
                  onChange={(e) => setEditBedForm({ ...editBedForm, bedCategory: e.target.value })}
                  required
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Current Status</label>
                <select
                  value={editBedForm.status}
                  onChange={(e) => setEditBedForm({ ...editBedForm, status: e.target.value as BedStatus })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="RESERVED">RESERVED</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Notes</label>
                <input
                  type="text"
                  value={editBedForm.notes}
                  onChange={(e) => setEditBedForm({ ...editBedForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border rounded border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBed(null)}
                  className="px-4 py-2 border rounded text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded font-semibold"
                >
                  Save Bed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
