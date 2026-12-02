import API_BASE_URL from './api';
import React, { useState, useEffect } from 'react';
import { HospitalProfile, Department, Facility, AuditLog, LocationInfo, Doctor, Ward, Bed, BedAssignment, PublicBedAvailability } from './types';
import { 
  Building2, 
  MapPin, 
  ShieldCheck, 
  Activity, 
  Stethoscope, 
  Lock, 
  LogOut, 
  Bed as BedIcon, 
  HeartPulse,
  Navigation,
  Plus,
  Edit,
  Trash2,
  Loader2,
  Calendar,
  FileText
} from './components/Icons';
import { PublicDoctorDirectory } from './components/PublicDoctorDirectory';
import { DoctorAdminPanel } from './components/DoctorAdminPanel';
import { WardAndBedAdminPanel } from './components/WardAndBedAdminPanel';
import { PublicBedAvailabilitySection } from './components/PublicBedAvailabilitySection';
import { AppointmentBookingPortal } from './components/AppointmentBookingPortal';
import { AppointmentAdminPanel } from './components/AppointmentAdminPanel';
import { PatientMedicalRecordsPortal } from './components/PatientMedicalRecordsPortal';
import { NotificationBellPanel } from './components/NotificationBellPanel';

export default function App() {
  const [activeTab, setActiveTab] = useState<'public' | 'appointments' | 'emr' | 'admin'>('public');
  const [adminSection, setAdminSection] = useState<'beds' | 'doctors' | 'appointments' | 'location' | 'profile' | 'departments' | 'facilities' | 'audit'>('beds');
  
  // Data State
  const [profile, setProfile] = useState<HospitalProfile | null>(null);
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Doctors State
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialities, setSpecialities] = useState<string[]>([]);
  const [selectedSpeciality, setSelectedSpeciality] = useState('all');
  const [doctorSearchQuery, setDoctorSearchQuery] = useState('');

  // Milestone 3 Phase 1: Wards, Beds, and Availability
  const [wards, setWards] = useState<Ward[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [assignments, setAssignments] = useState<BedAssignment[]>([]);
  const [publicBedAvailabilities, setPublicBedAvailabilities] = useState<PublicBedAvailability[]>([]);

  // Location Coordinates Form (Admin)
  const [coordForm, setCoordForm] = useState({
    latitude: '',
    longitude: '',
    coordinatesVerified: false
  });

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    hospitalName: '',
    hospitalType: '',
    locationAddress: '',
    landmark: '',
    mandal: '',
    district: '',
    state: '',
    pincode: '',
    existingRecordsType: '',
  });

  // Department Modals & State
  const [showAddDeptModal, setShowAddDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [deptForm, setDeptForm] = useState({
    name: '',
    displayName: '',
    code: '',
    description: '',
    displayOrder: 1,
    active: true,
  });

  // Facility Modals & State
  const [showAddFacilityModal, setShowAddFacilityModal] = useState(false);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [facilityForm, setFacilityForm] = useState({
    name: '',
    displayName: '',
    code: '',
    description: '',
    operationalStatus: 'PENDING_VERIFICATION',
    configuredCategory: true,
    confirmedOperational: false,
    displayOrder: 1,
  });

  // Auth State
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isPublicLoading, setIsPublicLoading] = useState(true);

  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  // Load public data on mount
  useEffect(() => {
    fetchPublicData();
  }, []);

  // Debounced search for public doctors to avoid lag during typing
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPublicDoctors();
    }, 250);
    return () => clearTimeout(timer);
  }, [selectedSpeciality, doctorSearchQuery]);

  // Load admin data when token changes or admin tab changes
  useEffect(() => {
    if (token) {
      fetchAdminData();
    }
  }, [token, adminSection]);

  const fetchPublicData = async () => {
    setIsPublicLoading(true);
    try {
      const [profRes, locRes, deptRes, facRes, specRes, bedAvailRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/hospital-profile/public`),
        fetch(`${API_BASE_URL}/api/location/public`),
        fetch(`${API_BASE_URL}/api/departments/public`),
        fetch(`${API_BASE_URL}/api/facilities/public`),
        fetch(`${API_BASE_URL}/api/doctors/public/specialities`),
        fetch(`${API_BASE_URL}/api/beds/public/availability`)
      ]);

      if (profRes.ok) setProfile(await profRes.json());
      if (locRes.ok) {
        const loc = await locRes.json();
        setLocationInfo(loc);
        setCoordForm({
          latitude: loc.latitude ? String(loc.latitude) : '',
          longitude: loc.longitude ? String(loc.longitude) : '',
          coordinatesVerified: loc.coordinatesVerified || false
        });
      }
      if (deptRes.ok) setDepartments(await deptRes.json());
      if (facRes.ok) setFacilities(await facRes.json());
      if (specRes.ok) setSpecialities(await specRes.json());
      if (bedAvailRes.ok) setPublicBedAvailabilities(await bedAvailRes.json());
    } catch {
      // Fallback display if backend is starting
      setProfile({
        id: 1,
        hospitalName: "Dr. Durga Prasad Hospital",
        hospitalType: "Multi-speciality",
        locationAddress: "Near Udipi Hotel, Tuni Mandal, Kakinada District, Andhra Pradesh 533401, India.",
        landmark: "Near Udipi Hotel",
        mandal: "Tuni Mandal",
        district: "Kakinada District",
        state: "Andhra Pradesh",
        pincode: "533401",
        country: "India",
        coordinatesVerified: false,
        existingRecordsType: "Manual registers",
        status: "OPERATIONAL",
        totalBedsAcrossUnits: 0,
        totalAvailableBeds: 0
      });
      setLocationInfo({
        hospitalName: "Dr. Durga Prasad Hospital",
        locationAddress: "Dr. Durga Prasad Hospital, Near Udipi Hotel, Tuni Mandal, Kakinada District, Andhra Pradesh 533401, India.",
        landmark: "Near Udipi Hotel",
        mandal: "Tuni Mandal",
        district: "Kakinada District",
        state: "Andhra Pradesh",
        pincode: "533401",
        country: "India",
        coordinatesVerified: false,
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Dr.+Durga+Prasad+Hospital,+Near+Udipi+Hotel,+Tuni+Mandal,+Kakinada+District,+Andhra+Pradesh+533401,+India.",
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Dr.+Durga+Prasad+Hospital,+Near+Udipi+Hotel,+Tuni+Mandal,+Kakinada+District,+Andhra+Pradesh+533401,+India."
      });
    } finally {
      setIsPublicLoading(false);
    }
  };

  const fetchPublicDoctors = async () => {
    try {
      const url = new URL(`${API_BASE_URL}/api/doctors/public`);
      if (selectedSpeciality && selectedSpeciality !== 'all') {
        url.searchParams.set('speciality', selectedSpeciality);
      }
      if (doctorSearchQuery) {
        url.searchParams.set('search', doctorSearchQuery);
      }
      const res = await fetch(url.toString());
      if (res.ok) {
        setDoctors(await res.json());
      }
    } catch {
      setDoctors([]);
    }
  };

  const fetchAdminData = async () => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      if (adminSection === 'beds') {
        const [wardsRes, bedsRes, assignRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/admin/wards`, { headers }),
          fetch(`${API_BASE_URL}/api/admin/beds`, { headers }),
          fetch(`${API_BASE_URL}/api/admin/beds/assignments`, { headers })
        ]);
        if (wardsRes.ok) setWards(await wardsRes.json());
        if (bedsRes.ok) setBeds(await bedsRes.json());
        if (assignRes.ok) setAssignments(await assignRes.json());
      } else if (adminSection === 'doctors') {
        const res = await fetch(`${API_BASE_URL}/api/admin/doctors`, { headers });
        if (res.ok) setDoctors(await res.json());
      } else if (adminSection === 'departments') {
        const res = await fetch(`${API_BASE_URL}/api/admin/departments`, { headers });
        if (res.ok) setDepartments(await res.json());
      } else if (adminSection === 'facilities') {
        const res = await fetch(`${API_BASE_URL}/api/admin/facilities`, { headers });
        if (res.ok) setFacilities(await res.json());
      } else if (adminSection === 'audit') {
        const res = await fetch(`${API_BASE_URL}/api/admin/audit-logs`, { headers });
        if (res.ok) setAuditLogs(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        localStorage.setItem('token', data.token);
        showNotification('Logged in successfully', 'success');
      } else {
        setLoginError('Invalid administrator credentials');
      }
    } catch {
      setLoginError('Connection failed to backend authentication service');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
    setActiveTab('public');
  };

  const handleUpdateCoordinates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/location`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          latitude: coordForm.latitude ? parseFloat(coordForm.latitude) : null,
          longitude: coordForm.longitude ? parseFloat(coordForm.longitude) : null,
          coordinatesVerified: coordForm.coordinatesVerified
        })
      });

      if (res.ok) {
        showNotification('Hospital geographic coordinates updated successfully', 'success');
        fetchPublicData();
      } else {
        showNotification('Failed to update coordinates', 'error');
      }
    } catch {
      showNotification('Error updating coordinates', 'error');
    }
  };

  // Profile Update Handler
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/hospital-profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profileForm)
      });
      if (res.ok) {
        showNotification('Hospital profile updated successfully', 'success');
        setIsEditingProfile(false);
        fetchPublicData();
      } else {
        const err = await res.json().catch(() => ({}));
        showNotification(err.message || 'Failed to update profile', 'error');
      }
    } catch {
      showNotification('Network error updating profile', 'error');
    }
  };

  // Department Handlers
  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const isEdit = !!editingDept;
    const url = isEdit
      ? `${API_BASE_URL}/api/admin/departments/${editingDept.id}`
      : `${API_BASE_URL}/api/admin/departments`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(deptForm)
      });
      if (res.ok) {
        showNotification(`Department ${isEdit ? 'updated' : 'added'} successfully`, 'success');
        setShowAddDeptModal(false);
        setEditingDept(null);
        fetchAdminData();
        fetchPublicData();
      } else {
        const err = await res.json().catch(() => ({}));
        showNotification(err.message || `Failed to ${isEdit ? 'update' : 'add'} department`, 'error');
      }
    } catch {
      showNotification(`Network error saving department`, 'error');
    }
  };

  const handleDeleteDepartment = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete the '${name}' department?`)) return;
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/departments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showNotification('Department deleted successfully', 'success');
        fetchAdminData();
        fetchPublicData();
      } else {
        const err = await res.json().catch(() => ({}));
        showNotification(err.message || 'Failed to delete department', 'error');
      }
    } catch {
      showNotification('Network error deleting department', 'error');
    }
  };

  // Facility Handlers
  const handleSaveFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const isEdit = !!editingFacility;
    const url = isEdit
      ? `${API_BASE_URL}/api/admin/facilities/${editingFacility.id}`
      : `${API_BASE_URL}/api/admin/facilities`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(facilityForm)
      });
      if (res.ok) {
        showNotification(`Facility ${isEdit ? 'updated' : 'added'} successfully`, 'success');
        setShowAddFacilityModal(false);
        setEditingFacility(null);
        fetchAdminData();
        fetchPublicData();
      } else {
        const err = await res.json().catch(() => ({}));
        showNotification(err.message || `Failed to ${isEdit ? 'update' : 'add'} facility`, 'error');
      }
    } catch {
      showNotification(`Network error saving facility`, 'error');
    }
  };

  const handleDeleteFacility = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete the '${name}' facility?`)) return;
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/facilities/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showNotification('Facility deleted successfully', 'success');
        fetchAdminData();
        fetchPublicData();
      } else {
        const err = await res.json().catch(() => ({}));
        showNotification(err.message || 'Failed to delete facility', 'error');
      }
    } catch {
      showNotification('Network error deleting facility', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {/* Top Notification Bar */}
      <div className="bg-navy-900 text-slate-200 text-xs py-2 px-4 border-b border-navy-800">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center space-x-2">
            <MapPin className="w-3.5 h-3.5 text-teal-400" />
            <span>Near Udipi Hotel, Tuni Mandal, Kakinada District, AP 533401</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              Multi-Speciality Platform • Milestone 3
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-teal-400 font-medium">Individual Bed & Ward Management Active</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row justify-between items-center py-3 lg:py-0 lg:h-20 gap-3">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('public')}>
            <div className="bg-navy-900 text-white p-2.5 rounded-lg shadow-sm border border-teal-500/30 flex items-center justify-center">
              <HeartPulse className="w-7 h-7 text-teal-400" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-navy-900 tracking-tight">
                Dr. Durga Prasad Hospital
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Multi-Speciality Care & Clinical Services • Tuni, Andhra Pradesh
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center lg:justify-end items-center gap-2">
            <button
              onClick={() => setActiveTab('public')}
              className={`px-3 py-2 rounded-md font-medium text-sm transition-colors ${
                activeTab === 'public'
                  ? 'bg-slate-100 text-navy-900 font-semibold'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Public Portal
            </button>
            <button
              onClick={() => setActiveTab('appointments')}
              className={`px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1.5 transition-colors ${
                activeTab === 'appointments'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'border border-teal-200 text-teal-700 hover:bg-teal-50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Book Appointment
            </button>
            <button
              onClick={() => setActiveTab('emr')}
              className={`px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1.5 transition-colors ${
                activeTab === 'emr'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-4 h-4 text-teal-600" />
              Medical Records
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1.5 transition-colors ${
                activeTab === 'admin'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Lock className="w-4 h-4 text-teal-400" />
              Hospital Admin
            </button>
          </div>
        </div>
      </header>

      {/* Status banner */}
      {message && (
        <div className={`py-2 px-4 text-sm text-center font-medium ${message.type === 'success' ? 'bg-teal-50 text-teal-800 border-b border-teal-200' : 'bg-red-50 text-red-800 border-b border-red-200'}`}>
          {message.text}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-grow">
        {isPublicLoading && activeTab === 'public' && (
          <div className="bg-teal-50 border-b border-teal-200 py-1.5 px-4 text-center text-xs text-teal-800 flex items-center justify-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600" />
            <span>Syncing hospital services and real-time bed availabilities...</span>
          </div>
        )}
        {activeTab === 'public' ? (
          <div className="space-y-12">
            {/* Hero Section */}
            <section className="bg-gradient-to-b from-slate-900 to-navy-900 text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-500/20">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-8 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-500/20 border border-teal-500/40 rounded-full text-teal-300 text-xs font-semibold uppercase tracking-wider">
                    <Activity className="w-3.5 h-3.5" />
                    Verified Healthcare Institution
                  </div>
                  <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                    Dedicated Multi-Speciality Medical Care in Tuni
                  </h2>
                  <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                    Providing essential clinical consultation, department specialities, and inpatient care. Currently modernizing health records from physical manual registers to our unified digital platform.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <div className="bg-slate-800/80 border border-slate-700/80 rounded-lg p-4 flex items-center space-x-3">
                      <Building2 className="w-6 h-6 text-teal-400" />
                      <div>
                        <div className="text-xs text-slate-400">Institutional Type</div>
                        <div className="text-sm font-semibold text-white">Multi-Speciality</div>
                      </div>
                    </div>
                    <div className="bg-slate-800/80 border border-slate-700/80 rounded-lg p-4 flex items-center space-x-3">
                      <BedIcon className="w-6 h-6 text-teal-400" />
                      <div>
                        <div className="text-xs text-slate-400">Clinical Bed Capacity</div>
                        <div className="text-sm font-semibold text-white">
                          {publicBedAvailabilities.reduce((acc, a) => acc + a.totalBeds, 0) > 0
                            ? `${publicBedAvailabilities.reduce((acc, a) => acc + a.totalBeds, 0)} Total Configured Beds`
                            : 'Dynamically Configurable'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 bg-white text-slate-900 p-6 rounded-xl shadow-lg border border-slate-200">
                  <h3 className="text-lg font-bold text-navy-900 mb-2 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-teal-600" /> Hospital Location
                  </h3>
                  <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                    {locationInfo?.locationAddress || "Dr. Durga Prasad Hospital, Near Udipi Hotel, Tuni Mandal, Kakinada District, Andhra Pradesh 533401, India."}
                  </p>
                  <div className="border-t border-slate-200 pt-3 text-xs text-slate-500 space-y-1">
                    <p><strong>Landmark:</strong> Near Udipi Hotel</p>
                    <p><strong>District:</strong> Kakinada District</p>
                    <p><strong>Mandal:</strong> Tuni Mandal</p>
                    <p><strong>Pincode:</strong> 533401</p>
                    <div className="pt-2">
                      <a
                        href={locationInfo?.directionsUrl || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-teal-700 font-bold hover:underline"
                      >
                        <Navigation className="w-3.5 h-3.5" /> Navigate to Hospital
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* MILESTONE 3: Public Aggregated Bed Availability */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <PublicBedAvailabilitySection availabilities={publicBedAvailabilities} />
            </section>

            {/* Public Doctor Directory Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <PublicDoctorDirectory
                doctors={doctors}
                specialities={specialities}
                selectedSpeciality={selectedSpeciality}
                onSelectSpeciality={setSelectedSpeciality}
                searchQuery={doctorSearchQuery}
                onSearchChange={setDoctorSearchQuery}
              />
            </section>

            {/* Public Facilities Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm p-6 sm:p-8">
                <div className="mb-6 flex flex-wrap justify-between items-center gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <div className="flex items-center space-x-2 text-teal-700 font-semibold text-xs uppercase tracking-wider mb-1">
                      <Building2 className="w-4 h-4 text-teal-600" />
                      <span>Hospital Medical Facilities</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-navy-900">Hospital Facilities & Operational Services</h3>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 bg-teal-50 text-teal-800 border border-teal-200 rounded-full">
                    {facilities.length} Configured Facilities
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {facilities.map((fac) => (
                    <div
                      key={fac.id}
                      className="bg-slate-50 border border-slate-200 rounded-lg p-5 hover:border-teal-500 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                            <Activity className="w-5 h-5 text-teal-700" />
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                              fac.confirmedOperational
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {fac.operationalStatus.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <h4 className="font-bold text-navy-900 text-base mb-1.5">{fac.displayName}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-3">
                          {fac.description || 'Configured hospital operational facility.'}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-mono bg-white px-2 py-0.5 border border-slate-200 rounded text-teal-700 font-bold">
                          {fac.code}
                        </span>
                        <span>{fac.configuredCategory ? 'Configured Category' : 'Verified Facility'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Speciality Departments */}
            <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              <div className="mb-8 text-center max-w-2xl mx-auto">
                <h3 className="text-2xl sm:text-3xl font-bold text-navy-900">Departments</h3>
                <p className="text-sm text-slate-600 mt-2">
                  10 comprehensive clinical wings organized to deliver specialized diagnostic and treatment options.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {departments.map((dept) => (
                  <div key={dept.id} className="bg-white p-5 rounded-lg border border-slate-200 hover:border-teal-500 hover:shadow-md transition-all duration-200">
                    <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-navy-900 text-base mb-1">{dept.displayName}</h4>
                    <p className="text-xs text-slate-500 line-clamp-3 mb-2">{dept.description}</p>
                    <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-mono rounded">
                      {dept.code}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : activeTab === 'appointments' ? (
          <AppointmentBookingPortal
            departments={departments}
            doctors={doctors}
            onClose={() => setActiveTab('public')}
          />
        ) : activeTab === 'emr' ? (
          <PatientMedicalRecordsPortal
            doctors={doctors}
            adminToken={token}
            onClose={() => setActiveTab('public')}
          />
        ) : (
          /* Admin Dashboard */
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {!token ? (
              /* Admin Login Form */
              <div className="max-w-md mx-auto bg-white rounded-xl shadow-md border border-slate-200 p-8">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-navy-900 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                    <Lock className="w-6 h-6 text-teal-400" />
                  </div>
                  <h3 className="text-xl font-bold text-navy-900">Hospital Administrator Portal</h3>
                  <p className="text-xs text-slate-500 mt-1">Sign in with authorized administrator credentials</p>
                </div>

                {loginError && (
                  <div className="p-3 mb-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
                    {loginError}
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. admin"
                      required
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-2.5 bg-navy-900 text-white font-semibold text-sm rounded-md hover:bg-slate-800 transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isLoggingIn && <Loader2 className="w-4 h-4 animate-spin text-teal-400" />}
                    {isLoggingIn ? 'Verifying Credentials...' : 'Authenticate & Enter'}
                  </button>
                  <p className="text-[11px] text-slate-400 text-center">
                    Default initialization account configured in database migrations.
                  </p>
                </form>
              </div>
            ) : (
              /* Authenticated Admin Management View */
              <div>
                <div className="flex flex-wrap justify-between items-center mb-6 border-b border-slate-200 pb-4 gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-navy-900">Hospital Control Console</h2>
                    <p className="text-xs text-slate-500">Dr. Durga Prasad Hospital Administration</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <NotificationBellPanel token={token} />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-red-300 text-red-600 rounded text-xs font-medium hover:bg-red-50"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                  </div>
                </div>

                {/* Sub-nav */}
                <div className="flex space-x-2 border-b border-slate-200 mb-6 overflow-x-auto">
                  {(['beds', 'doctors', 'appointments', 'location', 'profile', 'departments', 'facilities', 'audit'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setAdminSection(tab)}
                      className={`pb-2 px-3 text-sm font-medium border-b-2 capitalize transition-colors whitespace-nowrap ${
                        adminSection === tab
                          ? 'border-teal-600 text-teal-700 font-semibold'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab === 'beds' ? 'Bed & Ward Management' : tab === 'location' ? 'Coordinates & Map' : tab}
                    </button>
                  ))}
                </div>

                {/* MILESTONE 3: Ward & Individual Bed Management Panel */}
                {adminSection === 'beds' && (
                  <WardAndBedAdminPanel
                    wards={wards}
                    beds={beds}
                    assignments={assignments}
                    token={token}
                    onRefresh={() => {
                      fetchAdminData();
                      fetchPublicData();
                    }}
                    showMessage={showNotification}
                  />
                )}

                {/* Online Appointment Management Panel */}
                {adminSection === 'appointments' && (
                  <AppointmentAdminPanel token={token} />
                )}

                {/* Doctor Administration Panel */}
                {adminSection === 'doctors' && (
                  <DoctorAdminPanel
                    doctors={doctors}
                    token={token}
                    onRefresh={fetchAdminData}
                    showMessage={showNotification}
                  />
                )}

                {/* Online Appointment Management Panel */}
                {adminSection === 'appointments' && (
                  <AppointmentAdminPanel token={token} />
                )}

                {/* Location & Coordinates Configuration */}
                {adminSection === 'location' && (
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm max-w-2xl space-y-4">
                    <h4 className="font-bold text-navy-900 text-base">Configure Hospital Physical Coordinates</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Supply exact verified latitude and longitude coordinates. OpenStreetMap marker will activate once verified by administration.
                    </p>
                    <form onSubmit={handleUpdateCoordinates} className="space-y-4 text-xs">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="font-semibold block mb-1">Latitude</label>
                          <input
                            type="number"
                            step="any"
                            placeholder="e.g. 17.3570"
                            value={coordForm.latitude}
                            onChange={(e) => setCoordForm({ ...coordForm, latitude: e.target.value })}
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Longitude</label>
                          <input
                            type="number"
                            step="any"
                            placeholder="e.g. 82.5510"
                            value={coordForm.longitude}
                            onChange={(e) => setCoordForm({ ...coordForm, longitude: e.target.value })}
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="checkbox"
                          id="verifyCoords"
                          checked={coordForm.coordinatesVerified}
                          onChange={(e) => setCoordForm({ ...coordForm, coordinatesVerified: e.target.checked })}
                          className="rounded text-teal-600 focus:ring-teal-500"
                        />
                        <label htmlFor="verifyCoords" className="font-medium text-slate-700">
                          Mark coordinates as officially verified by hospital administration
                        </label>
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg text-xs"
                      >
                        Save Coordinates
                      </button>
                    </form>
                  </div>
                )}

                {/* Audit Logs */}
                {adminSection === 'audit' && (
                  <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200 bg-slate-50 font-bold text-sm text-navy-900 flex justify-between items-center">
                      <span>Audit Trails & System Activity</span>
                      <span className="text-xs text-slate-400">Latest 100 immutable events</span>
                    </div>
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 text-slate-600">
                        <tr>
                          <th className="p-3">Timestamp</th>
                          <th className="p-3">User</th>
                          <th className="p-3">Action</th>
                          <th className="p-3">Entity</th>
                          <th className="p-3">Details</th>
                          <th className="p-3">IP Address</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {auditLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="p-3 text-slate-500 whitespace-nowrap">{log.createdAt}</td>
                            <td className="p-3 font-semibold">{log.username}</td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-mono">
                                {log.action}
                              </span>
                            </td>
                            <td className="p-3">{log.entityName}</td>
                            <td className="p-3 text-slate-600">{log.details}</td>
                            <td className="p-3 font-mono text-slate-400">{log.ipAddress}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Profile Overview & Edit */}
                {adminSection === 'profile' && profile && (
                  <div className="bg-white p-6 rounded-lg border border-slate-200 space-y-4 text-sm">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                      <div>
                        <h4 className="font-bold text-navy-900 text-base">Verified Hospital Profile Information</h4>
                        <p className="text-xs text-slate-500">Official hospital credentials and administrative data</p>
                      </div>
                      <button
                        onClick={() => {
                          if (!isEditingProfile) {
                            setProfileForm({
                              hospitalName: profile.hospitalName,
                              hospitalType: profile.hospitalType,
                              locationAddress: profile.locationAddress,
                              landmark: profile.landmark || '',
                              mandal: profile.mandal || '',
                              district: profile.district || '',
                              state: profile.state || '',
                              pincode: profile.pincode || '',
                              existingRecordsType: profile.existingRecordsType,
                            });
                          }
                          setIsEditingProfile(!isEditingProfile);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                      >
                        <Edit className="w-3.5 h-3.5" /> {isEditingProfile ? 'Cancel Edit' : 'Edit Profile'}
                      </button>
                    </div>

                    {isEditingProfile ? (
                      <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="font-semibold block mb-1">Hospital Name</label>
                            <input
                              type="text"
                              value={profileForm.hospitalName}
                              onChange={(e) => setProfileForm({ ...profileForm, hospitalName: e.target.value })}
                              required
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Hospital Classification</label>
                            <input
                              type="text"
                              value={profileForm.hospitalType}
                              onChange={(e) => setProfileForm({ ...profileForm, hospitalType: e.target.value })}
                              required
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="font-semibold block mb-1">Official Address</label>
                            <input
                              type="text"
                              value={profileForm.locationAddress}
                              onChange={(e) => setProfileForm({ ...profileForm, locationAddress: e.target.value })}
                              required
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Landmark</label>
                            <input
                              type="text"
                              value={profileForm.landmark}
                              onChange={(e) => setProfileForm({ ...profileForm, landmark: e.target.value })}
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Mandal</label>
                            <input
                              type="text"
                              value={profileForm.mandal}
                              onChange={(e) => setProfileForm({ ...profileForm, mandal: e.target.value })}
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">District</label>
                            <input
                              type="text"
                              value={profileForm.district}
                              onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">State</label>
                            <input
                              type="text"
                              value={profileForm.state}
                              onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Pincode</label>
                            <input
                              type="text"
                              value={profileForm.pincode}
                              onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Existing Records Medium</label>
                            <input
                              type="text"
                              value={profileForm.existingRecordsType}
                              onChange={(e) => setProfileForm({ ...profileForm, existingRecordsType: e.target.value })}
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsEditingProfile(false)}
                            className="px-4 py-2 border rounded text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded font-semibold"
                          >
                            Save Profile Changes
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="p-3 bg-slate-50 rounded border border-slate-100">
                          <span className="text-slate-500 block">Hospital Name</span>
                          <strong className="text-slate-900 text-sm">{profile.hospitalName}</strong>
                        </div>
                        <div className="p-3 bg-slate-50 rounded border border-slate-100">
                          <span className="text-slate-500 block">Hospital Classification</span>
                          <strong className="text-slate-900 text-sm">{profile.hospitalType}</strong>
                        </div>
                        <div className="p-3 bg-slate-50 rounded border border-slate-100 md:col-span-2">
                          <span className="text-slate-500 block">Official Address</span>
                          <strong className="text-slate-900">{profile.locationAddress}</strong>
                        </div>
                        <div className="p-3 bg-slate-50 rounded border border-slate-100">
                          <span className="text-slate-500 block">Landmark</span>
                          <strong className="text-slate-900">{profile.landmark || '—'}</strong>
                        </div>
                        <div className="p-3 bg-slate-50 rounded border border-slate-100">
                          <span className="text-slate-500 block">District & Mandal</span>
                          <strong className="text-slate-900">{profile.mandal}, {profile.district}</strong>
                        </div>
                        <div className="p-3 bg-slate-50 rounded border border-slate-100">
                          <span className="text-slate-500 block">Existing Records Medium</span>
                          <strong className="text-slate-900">{profile.existingRecordsType}</strong>
                        </div>
                        <div className="p-3 bg-slate-50 rounded border border-slate-100">
                          <span className="text-slate-500 block">Current Status</span>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold">
                            {profile.status}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Departments Admin list with Add, Edit, Delete */}
                {adminSection === 'departments' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
                      <div>
                        <h4 className="font-bold text-navy-900 text-base">Managed Hospital Clinical Departments</h4>
                        <p className="text-xs text-slate-500">Configure medical specialties, descriptions, and active status</p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingDept(null);
                          setDeptForm({
                            name: '',
                            displayName: '',
                            code: '',
                            description: '',
                            displayOrder: departments.length + 1,
                            active: true,
                          });
                          setShowAddDeptModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                      >
                        <Plus className="w-4 h-4" /> Add Department
                      </button>
                    </div>

                    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 text-slate-600">
                          <tr>
                            <th className="p-3">Order</th>
                            <th className="p-3">Code</th>
                            <th className="p-3">Display Name</th>
                            <th className="p-3">Description</th>
                            <th className="p-3">Status</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {departments.map((d) => (
                            <tr key={d.id} className="hover:bg-slate-50 transition">
                              <td className="p-3">{d.displayOrder}</td>
                              <td className="p-3 font-mono text-teal-700 font-bold">{d.code}</td>
                              <td className="p-3 font-semibold text-navy-900">{d.displayName}</td>
                              <td className="p-3 text-slate-500">{d.description}</td>
                              <td className="p-3">
                                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded font-medium">
                                  {d.active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                <button
                                  onClick={() => {
                                    setEditingDept(d);
                                    setDeptForm({
                                      name: d.name,
                                      displayName: d.displayName,
                                      code: d.code,
                                      description: d.description || '',
                                      displayOrder: d.displayOrder || 1,
                                      active: d.active,
                                    });
                                    setShowAddDeptModal(true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-teal-50 text-teal-700 border border-teal-200 rounded hover:bg-teal-100 font-medium"
                                  title="Edit Department"
                                >
                                  <Edit className="w-3 h-3" /> Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteDepartment(d.id, d.displayName)}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 font-medium"
                                  title="Delete Department"
                                >
                                  <Trash2 className="w-3 h-3" /> Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Facilities Admin list with Add, Edit, Delete */}
                {adminSection === 'facilities' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
                      <div>
                        <h4 className="font-bold text-navy-900 text-base">Managed Facilities & Operational Statuses</h4>
                        <p className="text-xs text-slate-500">Configure medical facilities, operational readiness, and categories</p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingFacility(null);
                          setFacilityForm({
                            name: '',
                            displayName: '',
                            code: '',
                            description: '',
                            operationalStatus: 'PENDING_VERIFICATION',
                            configuredCategory: true,
                            confirmedOperational: false,
                            displayOrder: facilities.length + 1,
                          });
                          setShowAddFacilityModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                      >
                        <Plus className="w-4 h-4" /> Add Facility
                      </button>
                    </div>

                    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 text-slate-600">
                          <tr>
                            <th className="p-3">Order</th>
                            <th className="p-3">Code</th>
                            <th className="p-3">Facility Name</th>
                            <th className="p-3">Operational Status</th>
                            <th className="p-3">Category Type</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {facilities.map((f) => (
                            <tr key={f.id} className="hover:bg-slate-50 transition">
                              <td className="p-3">{f.displayOrder}</td>
                              <td className="p-3 font-mono text-teal-700 font-bold">{f.code}</td>
                              <td className="p-3 font-semibold text-navy-900">{f.displayName}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded font-medium ${
                                  f.confirmedOperational ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {f.operationalStatus}
                                </span>
                              </td>
                              <td className="p-3 text-slate-500">
                                {f.configuredCategory ? 'Configured Category' : 'Confirmed'}
                              </td>
                              <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                <button
                                  onClick={() => {
                                    setEditingFacility(f);
                                    setFacilityForm({
                                      name: f.name,
                                      displayName: f.displayName,
                                      code: f.code,
                                      description: f.description || '',
                                      operationalStatus: f.operationalStatus,
                                      configuredCategory: f.configuredCategory,
                                      confirmedOperational: f.confirmedOperational,
                                      displayOrder: f.displayOrder || 1,
                                    });
                                    setShowAddFacilityModal(true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-teal-50 text-teal-700 border border-teal-200 rounded hover:bg-teal-100 font-medium"
                                  title="Edit Facility"
                                >
                                  <Edit className="w-3 h-3" /> Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteFacility(f.id, f.displayName)}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 font-medium"
                                  title="Delete Facility"
                                >
                                  <Trash2 className="w-3 h-3" /> Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Modal: Add / Edit Department */}
                {showAddDeptModal && (
                  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
                      <h4 className="text-base font-bold text-navy-900">
                        {editingDept ? 'Edit Clinical Department' : 'Add Clinical Department'}
                      </h4>
                      <form onSubmit={handleSaveDepartment} className="space-y-3 text-xs">
                        <div>
                          <label className="font-semibold block mb-1">Department Identifier (e.g. CARDIOLOGY)</label>
                          <input
                            type="text"
                            value={deptForm.name}
                            onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                            required
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Display Name (e.g. Cardiology)</label>
                          <input
                            type="text"
                            value={deptForm.displayName}
                            onChange={(e) => setDeptForm({ ...deptForm, displayName: e.target.value })}
                            required
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="font-semibold block mb-1">Department Code</label>
                            <input
                              type="text"
                              value={deptForm.code}
                              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value.toUpperCase() })}
                              placeholder="e.g. CARD"
                              required
                              className="w-full px-3 py-2 border rounded border-slate-300 font-mono"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Display Order</label>
                            <input
                              type="number"
                              value={deptForm.displayOrder}
                              onChange={(e) => setDeptForm({ ...deptForm, displayOrder: parseInt(e.target.value) || 1 })}
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Description / Clinical Wings</label>
                          <textarea
                            rows={2}
                            value={deptForm.description}
                            onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddDeptModal(false);
                              setEditingDept(null);
                            }}
                            className="px-4 py-2 border rounded text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded font-semibold"
                          >
                            Save Department
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* Modal: Add / Edit Facility */}
                {showAddFacilityModal && (
                  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
                      <h4 className="text-base font-bold text-navy-900">
                        {editingFacility ? 'Edit Hospital Facility' : 'Add Hospital Facility'}
                      </h4>
                      <form onSubmit={handleSaveFacility} className="space-y-3 text-xs">
                        <div>
                          <label className="font-semibold block mb-1">Facility Identifier (e.g. ICU)</label>
                          <input
                            type="text"
                            value={facilityForm.name}
                            onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                            required
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Display Name (e.g. Intensive Care Unit)</label>
                          <input
                            type="text"
                            value={facilityForm.displayName}
                            onChange={(e) => setFacilityForm({ ...facilityForm, displayName: e.target.value })}
                            required
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="font-semibold block mb-1">Facility Code</label>
                            <input
                              type="text"
                              value={facilityForm.code}
                              onChange={(e) => setFacilityForm({ ...facilityForm, code: e.target.value.toUpperCase() })}
                              placeholder="e.g. ICU"
                              required
                              className="w-full px-3 py-2 border rounded border-slate-300 font-mono"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Display Order</label>
                            <input
                              type="number"
                              value={facilityForm.displayOrder}
                              onChange={(e) => setFacilityForm({ ...facilityForm, displayOrder: parseInt(e.target.value) || 1 })}
                              className="w-full px-3 py-2 border rounded border-slate-300"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Operational Status</label>
                          <select
                            value={facilityForm.operationalStatus}
                            onChange={(e) => {
                              const status = e.target.value;
                              setFacilityForm({
                                ...facilityForm,
                                operationalStatus: status,
                                confirmedOperational: status === 'OPERATIONAL'
                              });
                            }}
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          >
                            <option value="OPERATIONAL">OPERATIONAL</option>
                            <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
                            <option value="UNDER_MAINTENANCE">UNDER_MAINTENANCE</option>
                            <option value="PLANNED">PLANNED</option>
                          </select>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Description / Infrastructure</label>
                          <textarea
                            rows={2}
                            value={facilityForm.description}
                            onChange={(e) => setFacilityForm({ ...facilityForm, description: e.target.value })}
                            className="w-full px-3 py-2 border rounded border-slate-300"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddFacilityModal(false);
                              setEditingFacility(null);
                            }}
                            className="px-4 py-2 border rounded text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded font-semibold"
                          >
                            Save Facility
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-navy-900 text-slate-300 py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h5 className="text-white font-bold text-sm mb-2">Dr. Durga Prasad Hospital</h5>
            <p className="text-slate-400 leading-relaxed">
              Multi-speciality patient healthcare and medical services provider located in Tuni Mandal, Andhra Pradesh.
            </p>
          </div>
          <div>
            <h5 className="text-white font-bold text-sm mb-2">Registered Address</h5>
            <p className="text-slate-400 leading-relaxed">
              Near Udipi Hotel, Tuni Mandal,<br />
              Kakinada District, Andhra Pradesh 533401, India.
            </p>
          </div>
          <div>
            <h5 className="text-white font-bold text-sm mb-2">Information Accuracy Notice</h5>
            <p className="text-slate-400 leading-relaxed">
              Official records currently maintained via manual registers. Clinical ward bed allocation and patient availability managed under Milestone 3 Phase 1.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-4 border-t border-slate-800 text-center text-slate-500">
          © {new Date().getFullYear()} Dr. Durga Prasad Hospital. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
