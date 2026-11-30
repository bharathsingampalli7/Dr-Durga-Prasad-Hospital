-- V3__landmark_coordinates_and_doctors.sql
-- Milestone 2: Correct landmark spelling, add coordinates to hospital_profiles, and introduce Doctor & Schedule tables

-- 1. Correct landmark spelling in existing database records
UPDATE hospital_profiles
SET landmark = 'Near Udipi Hotel',
    location_address = REPLACE(location_address, 'Near Udupi Hotel', 'Near Udipi Hotel'),
    updated_at = CURRENT_TIMESTAMP
WHERE landmark LIKE '%Udupi%' OR location_address LIKE '%Udupi%';

-- 2. Add latitude and longitude columns to hospital_profiles
ALTER TABLE hospital_profiles
ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS coordinates_verified BOOLEAN DEFAULT FALSE NOT NULL;

-- 3. Doctor Table
CREATE TABLE IF NOT EXISTS doctors (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    photograph_url VARCHAR(500),
    speciality VARCHAR(100) NOT NULL,
    department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
    qualifications VARCHAR(255) NOT NULL,
    description TEXT,
    active BOOLEAN DEFAULT TRUE NOT NULL,
    presence_status VARCHAR(50) DEFAULT 'NOT_CONFIRMED' NOT NULL,
    presence_notes VARCHAR(255),
    presence_updated_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. Doctor Schedules (supports multiple sessions per day)
CREATE TABLE IF NOT EXISTS doctor_schedules (
    id BIGSERIAL PRIMARY KEY,
    doctor_id BIGINT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    day_of_week VARCHAR(20) NOT NULL, -- MONDAY, TUESDAY, WEDNESDAY, etc.
    session_name VARCHAR(100) DEFAULT 'General Consultation',
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_or_cabin VARCHAR(100),
    active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. Doctor Leave Records
CREATE TABLE IF NOT EXISTS doctor_leaves (
    id BIGSERIAL PRIMARY KEY,
    doctor_id BIGINT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_doctors_active ON doctors(active);
CREATE INDEX IF NOT EXISTS idx_doctors_speciality ON doctors(speciality);
CREATE INDEX IF NOT EXISTS idx_doctors_presence ON doctors(presence_status);
CREATE INDEX IF NOT EXISTS idx_doctor_schedules_doctor ON doctor_schedules(doctor_id);
CREATE INDEX IF NOT EXISTS idx_doctor_schedules_day ON doctor_schedules(day_of_week);
CREATE INDEX IF NOT EXISTS idx_doctor_leaves_doctor ON doctor_leaves(doctor_id);
CREATE INDEX IF NOT EXISTS idx_doctor_leaves_dates ON doctor_leaves(start_date, end_date);

-- Audit log migration
INSERT INTO audit_logs (username, action, entity_name, details, ip_address)
VALUES ('SYSTEM', 'MIGRATION_V3', 'DATABASE', 'Applied V3 migration: Landmark updated to Udipi Hotel, added coordinates schema, and created doctor management tables.', '127.0.0.1');
