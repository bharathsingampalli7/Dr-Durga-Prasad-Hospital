import React, { useState, useEffect } from 'react';
import API_BASE_URL from '../api';
import { Appointment } from '../types';
import { Calendar, CheckCircle2, AlertCircle } from './Icons';

interface AppointmentAdminPanelProps {
  token: string;
}

export const AppointmentAdminPanel: React.FC<AppointmentAdminPanelProps> = ({ token }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/appointments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setAppointments(await res.json());
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [token]);

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/appointments/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      }
    } catch {
      alert('Failed to update appointment status.');
    }
  };

  const filtered =
    filterStatus === 'ALL' ? appointments : appointments.filter((a) => a.status === filterStatus);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-teal-600" />
            Online Appointment Management
          </h3>
          <p className="text-xs text-slate-500">
            View, complete, or cancel patient appointments across all departments
          </p>
        </div>
        <div className="flex items-center gap-2">
          {['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded text-xs font-semibold ${
                filterStatus === st
                  ? 'bg-navy-900 text-white'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-6 text-center text-xs text-slate-500">Loading appointments...</div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No appointments found.</div>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Patient</th>
                <th className="p-3">Department & Doctor</th>
                <th className="p-3">Date & Slot</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-teal-700">{a.appointmentCode}</td>
                  <td className="p-3">
                    <div className="font-semibold text-navy-900">{a.patientName}</div>
                    <div className="text-slate-500">{a.patientPhone}</div>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold">{a.doctorName}</div>
                    <div className="text-slate-500">{a.departmentName}</div>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold">{a.appointmentDate}</div>
                    <div className="text-slate-500">{a.timeSlot}</div>
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        a.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : a.status === 'CANCELLED'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                    {a.status === 'CONFIRMED' && (
                      <>
                        <button
                          onClick={() => updateStatus(a.id, 'COMPLETED')}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded hover:bg-emerald-100 font-medium"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Complete
                        </button>
                        <button
                          onClick={() => updateStatus(a.id, 'CANCELLED')}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 font-medium"
                        >
                          <AlertCircle className="w-3 h-3" /> Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
