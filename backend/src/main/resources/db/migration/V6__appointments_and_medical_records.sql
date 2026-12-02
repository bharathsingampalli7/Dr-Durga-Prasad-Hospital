-- V6__appointments_and_medical_records.sql
-- Additive migration for Online Appointment Booking & Patient Medical Records (EMR)

-- 1. Add ROLE_DOCTOR and ROLE_PATIENT to roles
INSERT INTO roles (name, description) VALUES
('ROLE_DOCTOR', 'Authorized hospital doctor with access to patient medical records'),
('ROLE_PATIENT', 'Registered patient with access to own appointments and medical records')
ON CONFLICT (name) DO NOTHING;

-- 2. Online Appointment Booking Table
CREATE TABLE IF NOT EXISTS appointments (
    id BIGSERIAL PRIMARY KEY,
    appointment_code VARCHAR(30) NOT NULL UNIQUE,
    department_id BIGINT NOT NULL REFERENCES departments(id),
    doctor_id BIGINT NOT NULL REFERENCES doctors(id),
    patient_user_id BIGINT REFERENCES users(id),
    patient_name VARCHAR(150) NOT NULL,
    patient_phone VARCHAR(30) NOT NULL,
    patient_email VARCHAR(150),
    patient_age INTEGER,
    patient_gender VARCHAR(20),
    reason_for_visit TEXT,
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date ON appointments(doctor_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_phone ON appointments(patient_phone);
CREATE INDEX IF NOT EXISTS idx_appointments_code ON appointments(appointment_code);
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_appointment_slot
    ON appointments(doctor_id, appointment_date, time_slot)
    WHERE status <> 'CANCELLED';

-- 3. Patient Medical Profiles Table
CREATE TABLE IF NOT EXISTS patient_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE REFERENCES users(id),
    patient_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(20),
    blood_group VARCHAR(10),
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    address TEXT,
    emergency_contact VARCHAR(150),
    allergies TEXT,
    chronic_conditions TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_patient_profiles_phone ON patient_profiles(phone);
CREATE INDEX IF NOT EXISTS idx_patient_profiles_code ON patient_profiles(patient_code);

-- 4. Patient Medical Records Table
CREATE TABLE IF NOT EXISTS medical_records (
    id BIGSERIAL PRIMARY KEY,
    patient_profile_id BIGINT NOT NULL REFERENCES patient_profiles(id) ON DELETE CASCADE,
    doctor_id BIGINT REFERENCES doctors(id),
    record_type VARCHAR(40) NOT NULL,
    title VARCHAR(200) NOT NULL,
    diagnosis TEXT,
    prescription_details TEXT,
    doctor_notes TEXT,
    record_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_by_username VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_medical_records_patient ON medical_records(patient_profile_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_type ON medical_records(record_type);

-- 5. Medical Documents Table
CREATE TABLE IF NOT EXISTS medical_documents (
    id BIGSERIAL PRIMARY KEY,
    medical_record_id BIGINT NOT NULL REFERENCES medical_records(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(120) NOT NULL,
    file_size BIGINT NOT NULL,
    file_data BYTEA NOT NULL,
    uploaded_by VARCHAR(100) NOT NULL,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Medical Record Audit Logs Table
CREATE TABLE IF NOT EXISTS medical_record_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    medical_record_id BIGINT,
    patient_profile_id BIGINT,
    action VARCHAR(50) NOT NULL,
    performed_by VARCHAR(100) NOT NULL,
    user_role VARCHAR(100),
    details TEXT,
    ip_address VARCHAR(64),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_emr_audit_patient ON medical_record_audit_logs(patient_profile_id);
CREATE INDEX IF NOT EXISTS idx_emr_audit_created ON medical_record_audit_logs(created_at DESC);
