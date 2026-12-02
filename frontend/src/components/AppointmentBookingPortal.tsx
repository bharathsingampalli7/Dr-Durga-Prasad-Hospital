import React, { useState, useEffect } from 'react';
import API_BASE_URL from '../api';
import { Department, Doctor, Appointment, SlotAvailability } from '../types';
import { Calendar, Clock, CheckCircle2, AlertCircle, Search, Loader2, User } from './Icons';

interface AppointmentBookingPortalProps {
  departments: Department[];
  doctors: Doctor[];
  onClose: () => void;
}

export const AppointmentBookingPortal: React.FC<AppointmentBookingPortalProps> = ({
  departments,
  doctors,
  onClose,
}) => {
  const [subTab, setSubTab] = useState<'book' | 'history'>('book');

  // Booking State
  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [slotInfo, setSlotInfo] = useState<SlotAvailability | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>('');

  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('Male');
  const [reasonForVisit, setReasonForVisit] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  // History & Cancellation State
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupCode, setLookupCode] = useState('');
  const [historyList, setHistoryList] = useState<Appointment[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyMessage, setHistoryMessage] = useState('');

  const selectedDept = departments.find((d) => String(d.id) === selectedDeptId);
  const filteredDoctors = selectedDept
    ? doctors.filter(
        (doc) =>
          doc.active &&
          (doc.speciality.toLowerCase().includes(selectedDept.name.toLowerCase()) ||
            selectedDept.name.toLowerCase().includes(doc.speciality.toLowerCase()) ||
            doc.speciality.toLowerCase().includes(selectedDept.displayName.toLowerCase()))
      )
    : doctors.filter((d) => d.active);

  const displayDoctors = filteredDoctors.length > 0 ? filteredDoctors : doctors.filter((d) => d.active);
  const selectedDoctor = doctors.find((d) => String(d.id) === selectedDoctorId);

  useEffect(() => {
    if (selectedDoctorId && selectedDate) {
      fetchSlots(selectedDoctorId, selectedDate);
    } else {
      setSlotInfo(null);
      setSelectedSlot('');
    }
  }, [selectedDoctorId, selectedDate]);

  const fetchSlots = async (docId: string, date: string) => {
    setLoadingSlots(true);
    setSelectedSlot('');
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/appointments/public/slots?doctorId=${docId}&date=${date}`
      );
      if (res.ok) {
        setSlotInfo(await res.json());
      }
    } catch {
      setSlotInfo(null);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');
    if (!selectedDeptId || !selectedDoctorId || !selectedDate || !selectedSlot) {
      setBookingError('Please select department, doctor, date, and an available time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/appointments/public/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          departmentId: Number(selectedDeptId),
          doctorId: Number(selectedDoctorId),
          patientName,
          patientPhone,
          patientEmail: patientEmail || null,
          patientAge: patientAge ? Number(patientAge) : null,
          patientGender,
          reasonForVisit,
          appointmentDate: selectedDate,
          timeSlot: selectedSlot,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setConfirmedAppointment(data);
        if ('Notification' in window) {
          const sendNotif = () =>
            new Notification('Appointment Confirmed - Dr. Durga Prasad Hospital', {
              body: `ID: ${data.appointmentCode} | ${data.doctorName} on ${data.appointmentDate} at ${data.timeSlot}`,
            });
          if (Notification.permission === 'granted') {
            sendNotif();
          } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then((perm) => {
              if (perm === 'granted') sendNotif();
            });
          }
        }
      } else {
        setBookingError(data.error || 'Failed to book appointment.');
      }
    } catch {
      setBookingError('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingHistory(true);
    setHistoryMessage('');
    try {
      const params = new URLSearchParams();
      if (lookupPhone) params.set('phone', lookupPhone);
      if (lookupCode) params.set('code', lookupCode);
      const res = await fetch(`${API_BASE_URL}/api/appointments/public/history?${params.toString()}`);
      if (res.ok) {
        const list = await res.json();
        setHistoryList(list);
        if (list.length === 0) setHistoryMessage('No appointments found for the given details.');
      }
    } catch {
      setHistoryMessage('Failed to fetch appointment history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleCancel = async (code: string) => {
    if (!confirm(`Cancel appointment ${code}?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/appointments/public/${code}/cancel`, {
        method: 'PATCH',
      });
      if (res.ok) {
        setHistoryList((prev) =>
          prev.map((a) => (a.appointmentCode === code ? { ...a, status: 'CANCELLED' } : a))
        );
      }
    } catch {
      alert('Failed to cancel appointment.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
        <div className="bg-navy-900 text-white px-6 py-5 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-400" />
              Online Appointment Booking
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Book a consultation with Dr. Durga Prasad Hospital specialists or manage existing bookings
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSubTab('book')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                subTab === 'book' ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Book Appointment
            </button>
            <button
              onClick={() => setSubTab('history')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                subTab === 'history' ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              My Appointments / Cancel
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded text-xs font-semibold bg-slate-700 text-slate-200 hover:bg-slate-600"
            >
              Back
            </button>
          </div>
        </div>

        {subTab === 'book' ? (
          <div className="p-6">
            {confirmedAppointment ? (
              <div className="max-w-lg mx-auto text-center py-6 space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-navy-900">Appointment Confirmed!</h3>
                <p className="text-sm text-slate-600">
                  Your consultation has been scheduled. Please save your unique Appointment ID.
                </p>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-left text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Appointment ID:</span>
                    <span className="font-mono font-bold text-teal-700 text-base">
                      {confirmedAppointment.appointmentCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Patient:</span>
                    <span className="font-semibold text-navy-900">{confirmedAppointment.patientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Department:</span>
                    <span className="font-semibold">{confirmedAppointment.departmentName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Doctor:</span>
                    <span className="font-semibold">{confirmedAppointment.doctorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date & Time:</span>
                    <span className="font-semibold text-teal-700">
                      {confirmedAppointment.appointmentDate} at {confirmedAppointment.timeSlot}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Dr. Durga Prasad Hospital - Appointment Confirmed\nID: ${confirmedAppointment.appointmentCode}\nPatient: ${confirmedAppointment.patientName}\nDoctor: ${confirmedAppointment.doctorName} (${confirmedAppointment.departmentName})\nDate & Time: ${confirmedAppointment.appointmentDate} at ${confirmedAppointment.timeSlot}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-emerald-600 text-white rounded-md text-sm font-semibold hover:bg-emerald-700"
                  >
                    Save to My WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2.5 bg-slate-100 text-slate-800 border border-slate-300 rounded-md text-sm font-semibold hover:bg-slate-200"
                  >
                    Print / Save Receipt
                  </button>
                  <button
                    onClick={() => {
                      setConfirmedAppointment(null);
                      setSelectedSlot('');
                      setReasonForVisit('');
                    }}
                    className="px-5 py-2.5 bg-navy-900 text-white rounded-md text-sm font-semibold hover:bg-slate-800"
                  >
                    Book Another Appointment
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-6">
                {bookingError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {bookingError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Step 1: Department & Doctor */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-2">
                      1. Select Department & Doctor
                    </h3>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Department *</label>
                      <select
                        required
                        value={selectedDeptId}
                        onChange={(e) => {
                          setSelectedDeptId(e.target.value);
                          setSelectedDoctorId('');
                        }}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                      >
                        <option value="">-- Select Department --</option>
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.displayName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Doctor *</label>
                      <select
                        required
                        value={selectedDoctorId}
                        onChange={(e) => setSelectedDoctorId(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                      >
                        <option value="">-- Select Doctor --</option>
                        {displayDoctors.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.fullName} ({doc.speciality})
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedDoctor && (
                      <div className="bg-teal-50/60 border border-teal-200 rounded-lg p-3 text-xs space-y-1">
                        <div className="font-bold text-navy-900 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-teal-600" />
                          {selectedDoctor.fullName}
                        </div>
                        <div className="text-slate-600">
                          {selectedDoctor.qualifications || selectedDoctor.speciality}
                        </div>
                        <div className="text-teal-800 font-medium">
                          Status: {selectedDoctor.presenceStatus.replace(/_/g, ' ')}
                        </div>
                        {selectedDoctor.schedules && selectedDoctor.schedules.length > 0 && (
                          <div className="pt-1 text-slate-600">
                            <span className="font-semibold">Schedule:</span>{' '}
                            {selectedDoctor.schedules
                              .map((s) => `${s.dayOfWeek.slice(0, 3)} ${s.startTime}-${s.endTime}`)
                              .join(', ')}
                          </div>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Appointment Date *</label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Available Time Slots *
                      </label>
                      {loadingSlots ? (
                        <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                          <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                          Checking doctor availability...
                        </div>
                      ) : !selectedDoctorId ? (
                        <p className="text-xs text-slate-400">Select a doctor to view available slots.</p>
                      ) : slotInfo && !slotInfo.doctorAvailable ? (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded">
                          {slotInfo.unavailabilityReason || 'Doctor unavailable on selected date.'}
                        </div>
                      ) : slotInfo && slotInfo.availableSlots.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2">
                          {slotInfo.availableSlots.map((slot) => (
                            <button
                              type="button"
                              key={slot}
                              onClick={() => setSelectedSlot(slot)}
                              className={`py-2 px-2 rounded text-xs font-semibold border transition flex items-center justify-center gap-1 ${
                                selectedSlot === slot
                                  ? 'bg-teal-600 text-white border-teal-600'
                                  : 'bg-white text-slate-700 border-slate-300 hover:border-teal-500'
                              }`}
                            >
                              <Clock className="w-3 h-3" />
                              {slot}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">No slots available for this date.</p>
                      )}
                    </div>
                  </div>

                  {/* Step 2: Patient Details */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-2">
                      2. Patient Details
                    </h3>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Patient full name"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          value={patientPhone}
                          onChange={(e) => setPatientPhone(e.target.value)}
                          placeholder="e.g. 9876543210"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Optional)</label>
                        <input
                          type="email"
                          value={patientEmail}
                          onChange={(e) => setPatientEmail(e.target.value)}
                          placeholder="email@example.com"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                        <input
                          type="number"
                          min={0}
                          max={120}
                          value={patientAge}
                          onChange={(e) => setPatientAge(e.target.value)}
                          placeholder="Years"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                        <select
                          value={patientGender}
                          onChange={(e) => setPatientGender(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Reason for Visit / Symptoms
                      </label>
                      <textarea
                        rows={3}
                        value={reasonForVisit}
                        onChange={(e) => setReasonForVisit(e.target.value)}
                        placeholder="Briefly describe your symptoms or consultation purpose..."
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting || !selectedSlot}
                      className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm rounded-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      {submitting ? 'Confirming...' : 'Confirm Appointment'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="p-6 space-y-6">
            <form onSubmit={handleLookup} className="flex flex-wrap gap-3 items-end bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value)}
                  placeholder="Enter registered phone"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                />
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Or Appointment ID</label>
                <input
                  type="text"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder="e.g. APT-2026-XXXXXX"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loadingHistory}
                className="px-4 py-2 bg-navy-900 text-white rounded-md text-sm font-semibold hover:bg-slate-800 flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                {loadingHistory ? 'Searching...' : 'Find Appointments'}
              </button>
            </form>

            {historyMessage && (
              <p className="text-sm text-slate-500 text-center py-4">{historyMessage}</p>
            )}

            {historyList.length > 0 && (
              <div className="space-y-3">
                {historyList.map((apt) => (
                  <div
                    key={apt.id}
                    className="border border-slate-200 rounded-lg p-4 flex flex-wrap justify-between items-center gap-4 bg-white"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-teal-700 text-sm">
                          {apt.appointmentCode}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            apt.status === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : apt.status === 'CANCELLED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-navy-900">
                        {apt.doctorName} • {apt.departmentName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {apt.appointmentDate} at {apt.timeSlot} • Patient: {apt.patientName} ({apt.patientPhone})
                      </div>
                    </div>
                    {apt.status === 'CONFIRMED' && (
                      <button
                        onClick={() => handleCancel(apt.appointmentCode)}
                        className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded text-xs font-semibold hover:bg-red-100"
                      >
                        Cancel Appointment
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
