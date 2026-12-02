import React, { useState, useEffect } from 'react';
import API_BASE_URL from '../api';
import {
  PatientProfile,
  MedicalRecord,
  Doctor,
  MedicalRecordAuditLog,
} from '../types';
import {
  FileText,
  Lock,
  Plus,
  Search,
  User,
  Loader2,
  ShieldCheck,
  ExternalLink,
} from './Icons';

interface PatientMedicalRecordsPortalProps {
  doctors: Doctor[];
  adminToken: string | null;
  onClose: () => void;
}

export const PatientMedicalRecordsPortal: React.FC<PatientMedicalRecordsPortalProps> = ({
  doctors,
  adminToken,
  onClose,
}) => {
  const [emrToken, setEmrToken] = useState<string | null>(
    localStorage.getItem('emr_token') || adminToken
  );
  const [emrRoles, setEmrRoles] = useState<string[]>(() => {
    const saved = localStorage.getItem('emr_roles');
    if (saved) return JSON.parse(saved);
    return adminToken ? ['ROLE_HOSPITAL_ADMIN', 'ROLE_SUPER_ADMIN'] : [];
  });

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Registration fields
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regBloodGroup, setRegBloodGroup] = useState('');
  const [regGender, setRegGender] = useState('Male');

  // Patient View State
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [recordTypeFilter, setRecordTypeFilter] = useState('ALL');

  // Doctor / Admin EMR View State
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientProfile | null>(null);
  const [patientRecords, setPatientRecords] = useState<MedicalRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<MedicalRecordAuditLog[]>([]);
  const [staffTab, setStaffTab] = useState<'records' | 'audit'>('records');

  // Add Record Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRecType, setNewRecType] = useState('CONSULTATION');
  const [newRecTitle, setNewRecTitle] = useState('');
  const [newRecDoctorId, setNewRecDoctorId] = useState('');
  const [newRecDiagnosis, setNewRecDiagnosis] = useState('');
  const [newRecPrescription, setNewRecPrescription] = useState('');
  const [newRecNotes, setNewRecNotes] = useState('');

  const isStaff =
    emrRoles.includes('ROLE_DOCTOR') ||
    emrRoles.includes('ROLE_HOSPITAL_ADMIN') ||
    emrRoles.includes('ROLE_SUPER_ADMIN');

  useEffect(() => {
    if (!emrToken) return;
    if (isStaff) {
      fetchPatients('');
      fetchAuditLogs();
    } else {
      fetchOwnData();
    }
  }, [emrToken, recordTypeFilter]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        const data = await res.json();
        setEmrToken(data.token);
        setEmrRoles(data.roles || []);
        localStorage.setItem('emr_token', data.token);
        localStorage.setItem('emr_roles', JSON.stringify(data.roles || []));
      } else {
        setAuthError('Invalid credentials');
      }
    } catch {
      setAuthError('Connection failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/emr/public/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          fullName: regName,
          phone: regPhone,
          email: regEmail,
          bloodGroup: regBloodGroup,
          gender: regGender,
        }),
      });
      const data = res.headers.get('content-type')?.includes('application/json')
        ? await res.json()
        : {};
      if (res.ok) {
        setAuthMode('login');
        setAuthError('');
        alert(`Registered! Your Patient Code is ${data.patientCode}. Please sign in.`);
      } else {
        setAuthError(data.error || `Registration failed (${res.status})`);
      }
    } catch {
      setAuthError('Connection failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchOwnData = async () => {
    if (!emrToken) return;
    try {
      const [profRes, recRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/emr/patient/profile`, {
          headers: { Authorization: `Bearer ${emrToken}` },
        }),
        fetch(`${API_BASE_URL}/api/emr/patient/records?type=${recordTypeFilter}`, {
          headers: { Authorization: `Bearer ${emrToken}` },
        }),
      ]);
      if (profRes.ok) setProfile(await profRes.json());
      if (recRes.ok) setRecords(await recRes.json());
    } catch {
      // ignore
    }
  };

  const fetchPatients = async (q: string) => {
    if (!emrToken) return;
    const res = await fetch(
      `${API_BASE_URL}/api/emr/doctor/patients?query=${encodeURIComponent(q)}`,
      { headers: { Authorization: `Bearer ${emrToken}` } }
    );
    if (res.ok) setPatients(await res.json());
  };

  const fetchPatientRecords = async (patient: PatientProfile) => {
    if (!emrToken) return;
    setSelectedPatient(patient);
    const res = await fetch(
      `${API_BASE_URL}/api/emr/doctor/patients/${patient.id}/records`,
      { headers: { Authorization: `Bearer ${emrToken}` } }
    );
    if (res.ok) setPatientRecords(await res.json());
  };

  const fetchAuditLogs = async () => {
    if (!emrToken) return;
    const res = await fetch(`${API_BASE_URL}/api/emr/admin/audit-logs`, {
      headers: { Authorization: `Bearer ${emrToken}` },
    });
    if (res.ok) setAuditLogs(await res.json());
  };

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emrToken || !selectedPatient) return;
    const res = await fetch(`${API_BASE_URL}/api/emr/doctor/records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${emrToken}`,
      },
      body: JSON.stringify({
        patientProfileId: selectedPatient.id,
        doctorId: newRecDoctorId ? Number(newRecDoctorId) : null,
        recordType: newRecType,
        title: newRecTitle,
        diagnosis: newRecDiagnosis,
        prescriptionDetails: newRecPrescription,
        doctorNotes: newRecNotes,
      }),
    });
    if (res.ok) {
      setShowAddForm(false);
      setNewRecTitle('');
      setNewRecDiagnosis('');
      setNewRecPrescription('');
      setNewRecNotes('');
      fetchPatientRecords(selectedPatient);
      fetchAuditLogs();
    }
  };

  const handleUploadDoc = async (recordId: number, file: File) => {
    if (!emrToken || !selectedPatient) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE_URL}/api/emr/doctor/records/${recordId}/documents`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${emrToken}` },
      body: formData,
    });
    if (res.ok) {
      fetchPatientRecords(selectedPatient);
      fetchAuditLogs();
    }
  };

  const handleDownload = async (docId: number, fileName: string) => {
    if (!emrToken) return;
    const endpoint = isStaff
      ? `${API_BASE_URL}/api/emr/doctor/documents/${docId}`
      : `${API_BASE_URL}/api/emr/patient/documents/${docId}`;
    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${emrToken}` },
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  const handleLogout = () => {
    setEmrToken(null);
    setEmrRoles([]);
    localStorage.removeItem('emr_token');
    localStorage.removeItem('emr_roles');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
        <div className="bg-navy-900 text-white px-6 py-5 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-400" />
              Patient Medical Records (EMR)
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Secure role-based electronic health records, prescriptions, lab reports & audit trail
            </p>
          </div>
          <div className="flex items-center gap-2">
            {emrToken && (
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-red-600/80 hover:bg-red-600 text-white"
              >
                Sign Out EMR
              </button>
            )}
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded text-xs font-semibold bg-slate-700 text-slate-200 hover:bg-slate-600"
            >
              Back
            </button>
          </div>
        </div>

        {!emrToken ? (
          <div className="p-8 max-w-md mx-auto">
            <div className="flex border-b border-slate-200 mb-6">
              <button
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-2 text-xs font-bold border-b-2 ${
                  authMode === 'login' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'
                }`}
              >
                Patient / Doctor Sign In
              </button>
              <button
                onClick={() => setAuthMode('register')}
                className={`flex-1 py-2 text-xs font-bold border-b-2 ${
                  authMode === 'register' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'
                }`}
              >
                New Patient Registration
              </button>
            </div>

            {authError && (
              <div className="p-3 mb-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
                {authError}
              </div>
            )}

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-navy-900 text-white rounded-md text-sm font-semibold hover:bg-slate-800 flex items-center justify-center gap-2"
                >
                  {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <Lock className="w-4 h-4 text-teal-400" />
                  Access Medical Records
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="tel"
                    required
                    placeholder="Phone *"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Blood Group (e.g. O+)"
                    value={regBloodGroup}
                    onChange={(e) => setRegBloodGroup(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    placeholder="Email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                  />
                  <select
                    value={regGender}
                    onChange={(e) => setRegGender(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Choose Username *"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                />
                <input
                  type="password"
                  required
                  placeholder="Choose Password *"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-teal-600 text-white rounded-md text-sm font-semibold hover:bg-teal-700"
                >
                  Register Patient Account
                </button>
              </form>
            )}
          </div>
        ) : isStaff ? (
          <div className="p-6 space-y-6">
            <div className="flex gap-2 border-b border-slate-200 pb-3">
              <button
                onClick={() => setStaffTab('records')}
                className={`px-3 py-1.5 rounded text-xs font-semibold ${
                  staffTab === 'records' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Patient Records Management
              </button>
              <button
                onClick={() => setStaffTab('audit')}
                className={`px-3 py-1.5 rounded text-xs font-semibold ${
                  staffTab === 'audit' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                EMR Audit History
              </button>
            </div>

            {staffTab === 'records' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 space-y-3 border-r border-slate-200 pr-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      placeholder="Search name, phone, code..."
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded text-xs"
                    />
                    <button
                      onClick={() => fetchPatients(patientSearch)}
                      className="px-3 py-1.5 bg-navy-900 text-white rounded text-xs"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {patients.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => fetchPatientRecords(p)}
                        className={`p-3 rounded-lg border cursor-pointer text-xs ${
                          selectedPatient?.id === p.id
                            ? 'bg-teal-50 border-teal-500'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="font-bold text-navy-900">{p.fullName}</div>
                        <div className="text-slate-500">
                          {p.patientCode} • {p.phone}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-8 space-y-4">
                  {!selectedPatient ? (
                    <div className="text-center py-12 text-slate-400 text-sm">
                      Select a patient from the list to view or add medical records.
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-center bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <div>
                          <h4 className="font-bold text-navy-900">{selectedPatient.fullName}</h4>
                          <p className="text-xs text-slate-500">
                            {selectedPatient.patientCode} • {selectedPatient.gender || 'N/A'} • Blood:{' '}
                            {selectedPatient.bloodGroup || 'N/A'}
                          </p>
                        </div>
                        <button
                          onClick={() => setShowAddForm(!showAddForm)}
                          className="px-3 py-1.5 bg-teal-600 text-white rounded text-xs font-semibold flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Medical Record
                        </button>
                      </div>

                      {showAddForm && (
                        <form onSubmit={handleAddRecord} className="p-4 border border-teal-200 bg-teal-50/40 rounded-lg space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-3">
                            <select
                              value={newRecType}
                              onChange={(e) => setNewRecType(e.target.value)}
                              className="px-3 py-2 border border-slate-300 rounded bg-white"
                            >
                              <option value="CONSULTATION">Consultation History</option>
                              <option value="PRESCRIPTION">Digital Prescription</option>
                              <option value="LAB_REPORT">Laboratory Report</option>
                              <option value="TEST_REPORT">Medical Test Report</option>
                              <option value="DISCHARGE_SUMMARY">Discharge Summary</option>
                              <option value="DOCTOR_NOTE">Doctor Note</option>
                            </select>
                            <select
                              value={newRecDoctorId}
                              onChange={(e) => setNewRecDoctorId(e.target.value)}
                              className="px-3 py-2 border border-slate-300 rounded bg-white"
                            >
                              <option value="">-- Attending Doctor --</option>
                              {doctors.map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.fullName}
                                </option>
                              ))}
                            </select>
                          </div>
                          <input
                            type="text"
                            required
                            placeholder="Record Title *"
                            value={newRecTitle}
                            onChange={(e) => setNewRecTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Diagnosis / Findings"
                            value={newRecDiagnosis}
                            onChange={(e) => setNewRecDiagnosis(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                          />
                          <textarea
                            rows={2}
                            placeholder="Prescription Details"
                            value={newRecPrescription}
                            onChange={(e) => setNewRecPrescription(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                          />
                          <textarea
                            rows={2}
                            placeholder="Doctor Notes"
                            value={newRecNotes}
                            onChange={(e) => setNewRecNotes(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                          />
                          <button type="submit" className="px-4 py-2 bg-navy-900 text-white rounded font-semibold">
                            Save Record
                          </button>
                        </form>
                      )}

                      <div className="space-y-3">
                        {patientRecords.map((rec) => (
                          <div key={rec.id} className="border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="px-2 py-0.5 bg-teal-50 text-teal-800 rounded font-semibold text-[10px]">
                                  {rec.recordType.replace(/_/g, ' ')}
                                </span>
                                <h5 className="font-bold text-navy-900 text-sm mt-1">{rec.title}</h5>
                              </div>
                              <span className="text-slate-500">{rec.recordDate}</span>
                            </div>
                            {rec.diagnosis && <p><strong>Diagnosis:</strong> {rec.diagnosis}</p>}
                            {rec.prescriptionDetails && <p><strong>Prescription:</strong> {rec.prescriptionDetails}</p>}
                            {rec.doctorNotes && <p><strong>Notes:</strong> {rec.doctorNotes}</p>}
                            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap gap-2">
                                {rec.documents.map((doc) => (
                                  <button
                                    key={doc.id}
                                    onClick={() => handleDownload(doc.id, doc.fileName)}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
                                  >
                                    <ExternalLink className="w-3 h-3" /> {doc.fileName}
                                  </button>
                                ))}
                              </div>
                              <label className="cursor-pointer px-2.5 py-1 bg-teal-50 text-teal-700 border border-teal-200 rounded hover:bg-teal-100 font-semibold">
                                Upload Document
                                <input
                                  type="file"
                                  className="hidden"
                                  onChange={(e) => {
                                    if (e.target.files?.[0]) handleUploadDoc(rec.id, e.target.files[0]);
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-600">
                    <tr>
                      <th className="p-2.5">Timestamp</th>
                      <th className="p-2.5">User</th>
                      <th className="p-2.5">Action</th>
                      <th className="p-2.5">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="p-2.5 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                        <td className="p-2.5 font-semibold">{log.performedBy}</td>
                        <td className="p-2.5 font-mono text-teal-700">{log.action}</td>
                        <td className="p-2.5 text-slate-600">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {profile && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-navy-900">{profile.fullName}</h3>
                    <p className="text-xs text-slate-500">
                      Patient ID: <span className="font-mono font-bold text-teal-700">{profile.patientCode}</span> • Blood Group: {profile.bloodGroup || 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  Private Patient Record Access
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {['ALL', 'CONSULTATION', 'PRESCRIPTION', 'LAB_REPORT', 'TEST_REPORT', 'DISCHARGE_SUMMARY', 'DOCTOR_NOTE'].map((t) => (
                <button
                  key={t}
                  onClick={() => setRecordTypeFilter(t)}
                  className={`px-3 py-1 rounded text-xs font-semibold ${
                    recordTypeFilter === t ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {t.replace(/_/g, ' ')}
                </button>
              ))}
            </div>

            {records.length === 0 ? (
              <p className="text-center py-8 text-sm text-slate-500">No medical records found.</p>
            ) : (
              <div className="space-y-3">
                {records.map((rec) => (
                  <div key={rec.id} className="border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="px-2 py-0.5 bg-teal-50 text-teal-800 rounded font-semibold text-[10px]">
                        {rec.recordType.replace(/_/g, ' ')}
                      </span>
                      <span className="text-slate-500">{rec.recordDate}</span>
                    </div>
                    <h4 className="font-bold text-navy-900 text-sm">{rec.title}</h4>
                    {rec.doctorName && <p className="text-slate-500">Doctor: {rec.doctorName}</p>}
                    {rec.diagnosis && <p><strong>Diagnosis:</strong> {rec.diagnosis}</p>}
                    {rec.prescriptionDetails && <p><strong>Prescription:</strong> {rec.prescriptionDetails}</p>}
                    {rec.doctorNotes && <p><strong>Doctor Notes:</strong> {rec.doctorNotes}</p>}
                    {rec.documents.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-2">
                        {rec.documents.map((doc) => (
                          <button
                            key={doc.id}
                            onClick={() => handleDownload(doc.id, doc.fileName)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-medium"
                          >
                            <ExternalLink className="w-3 h-3" /> {doc.fileName}
                          </button>
                        ))}
                      </div>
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
