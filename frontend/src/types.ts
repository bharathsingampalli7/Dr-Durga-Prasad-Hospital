export interface HospitalProfile {
  id: number;
  hospitalName: string;
  hospitalType: string;
  locationAddress: string;
  landmark: string;
  mandal: string;
  district: string;
  state: string;
  pincode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  coordinatesVerified: boolean;
  logoUrl?: string;
  existingRecordsType: string;
  status: string;
  totalBedsAcrossUnits: number;
  totalAvailableBeds: number;
}

export interface LocationInfo {
  hospitalName: string;
  locationAddress: string;
  landmark: string;
  mandal: string;
  district: string;
  state: string;
  pincode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  coordinatesVerified: boolean;
  directionsUrl: string;
  googleMapsUrl: string;
}

export type PresenceStatus =
  | 'AVAILABLE_NOW'
  | 'SCHEDULED'
  | 'UNAVAILABLE'
  | 'ON_LEAVE'
  | 'NOT_CONFIRMED';

export interface DoctorSchedule {
  id: number;
  doctorId: number;
  dayOfWeek: string;
  sessionName: string;
  startTime: string;
  endTime: string;
  roomOrCabin?: string;
  active: boolean;
}

export interface Doctor {
  id: number;
  fullName: string;
  photographUrl?: string;
  speciality: string;
  departmentId?: number;
  departmentName?: string;
  qualifications: string;
  description?: string;
  active: boolean;
  presenceStatus: PresenceStatus;
  presenceNotes?: string;
  schedules?: DoctorSchedule[];
  nextScheduledConsultation?: string;
  consultationDays?: string[];
}

export interface Department {
  id: number;
  name: string;
  displayName: string;
  code: string;
  description: string;
  iconName?: string;
  active: boolean;
  displayOrder: number;
}

export interface Facility {
  id: number;
  name: string;
  displayName: string;
  code: string;
  description: string;
  iconName?: string;
  configuredCategory: boolean;
  confirmedOperational: boolean;
  operationalStatus: string;
  displayOrder: number;
}

export interface BedCapacity {
  id: number;
  wardOrUnitName: string;
  bedCategory: string;
  totalBeds: number;
  availableBeds: number;
  occupiedBeds: number;
  underMaintenanceBeds: number;
  active: boolean;
}

export interface AuditLog {
  id: number;
  username: string;
  action: string;
  entityName: string;
  entityId: string;
  details: string;
  ipAddress: string;
  createdAt: string;
}

// ================= MILESTONE 3 PHASE 1 TYPES =================
export type BedStatus =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'RESERVED'
  | 'MAINTENANCE'
  | 'OUT_OF_SERVICE';

export interface Ward {
  id: number;
  wardName: string;
  wardType: string;
  floorOrLocation?: string;
  description?: string;
  active: boolean;
  totalBeds: number;
  availableBeds: number;
  occupiedBeds: number;
  reservedBeds: number;
  maintenanceBeds: number;
}

export interface Bed {
  id: number;
  bedNumber: string;
  wardId: number;
  wardName: string;
  wardType: string;
  bedCategory: string;
  status: BedStatus;
  notes?: string;
  active: boolean;
  version: number;
  updatedAt: string;
  currentAdmissionReference?: string;
}

export interface BedAssignment {
  id: number;
  bedId: number;
  bedNumber: string;
  wardName: string;
  patientIdentifier: string;
  patientName?: string;
  contactNumber?: string;
  assignedByUsername?: string;
  dischargedByUsername?: string;
  admissionTimestamp: string;
  dischargeTimestamp?: string;
  status: string;
  notes?: string;
}

export interface PublicBedAvailability {
  wardName: string;
  bedCategory: string;
  totalBeds: number;
  availableBeds: number;
  occupiedBeds: number;
  maintenanceBeds: number;
  lastUpdatedTime: string;
  notice: string;
}

export interface Appointment {
  id: number;
  appointmentCode: string;
  departmentId: number;
  departmentName: string;
  doctorId: number;
  doctorName: string;
  doctorSpeciality?: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  patientAge?: number;
  patientGender?: string;
  reasonForVisit?: string;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  createdAt: string;
}

export interface SlotAvailability {
  doctorId: number;
  date: string;
  doctorAvailable: boolean;
  unavailabilityReason?: string;
  availableSlots: string[];
  bookedSlots: string[];
}

export interface PatientProfile {
  id: number;
  patientCode: string;
  fullName: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  phone: string;
  email?: string;
  address?: string;
  emergencyContact?: string;
  allergies?: string;
  chronicConditions?: string;
}

export interface MedicalDocument {
  id: number;
  fileName: string;
  contentType: string;
  fileSize: number;
  uploadedBy: string;
  uploadedAt: string;
}

export interface MedicalRecord {
  id: number;
  patientProfileId: number;
  patientName: string;
  patientCode: string;
  doctorId?: number;
  doctorName?: string;
  recordType: string;
  title: string;
  diagnosis?: string;
  prescriptionDetails?: string;
  doctorNotes?: string;
  recordDate: string;
  createdByUsername: string;
  createdAt: string;
  documents: MedicalDocument[];
}

export interface MedicalRecordAuditLog {
  id: number;
  medicalRecordId?: number;
  patientProfileId?: number;
  action: string;
  performedBy: string;
  userRole?: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
}
