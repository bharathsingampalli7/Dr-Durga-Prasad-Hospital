-- V4__individual_bed_and_ward_management.sql
-- Milestone 3 Phase 1: Wards, Individual Beds, and Bed Admissions/Discharge Assignments

-- 1. Wards Table
CREATE TABLE IF NOT EXISTS wards (
    id BIGSERIAL PRIMARY KEY,
    ward_name VARCHAR(120) NOT NULL UNIQUE,
    ward_type VARCHAR(80) NOT NULL, -- General Ward, Private Ward, Semi-Private Ward, ICU, NICU, PICU, Emergency Observation, Other
    floor_or_location VARCHAR(120),
    description TEXT,
    active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Beds Table
CREATE TABLE IF NOT EXISTS beds (
    id BIGSERIAL PRIMARY KEY,
    bed_number VARCHAR(50) NOT NULL,
    ward_id BIGINT NOT NULL REFERENCES wards(id) ON DELETE RESTRICT,
    bed_category VARCHAR(80) NOT NULL, -- Standard, Intensive Care, Ventilator-equipped, Pediatric, etc.
    status VARCHAR(50) DEFAULT 'AVAILABLE' NOT NULL, -- AVAILABLE, OCCUPIED, RESERVED, MAINTENANCE, OUT_OF_SERVICE
    notes VARCHAR(255),
    active BOOLEAN DEFAULT TRUE NOT NULL,
    version BIGINT DEFAULT 0 NOT NULL, -- Optimistic locking for concurrency control
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_ward_bed_number UNIQUE (ward_id, bed_number)
);

-- 3. Bed Assignments Table (Admission & Discharge tracking with complete history)
CREATE TABLE IF NOT EXISTS bed_assignments (
    id BIGSERIAL PRIMARY KEY,
    bed_id BIGINT NOT NULL REFERENCES beds(id) ON DELETE RESTRICT,
    patient_identifier VARCHAR(100) NOT NULL, -- Masked ID or Admission Reference (e.g. ADM-2026-001)
    patient_name VARCHAR(150), -- Strictly confidential / internal
    contact_number VARCHAR(30),
    assigned_by_username VARCHAR(100),
    discharged_by_username VARCHAR(100),
    admission_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    discharge_timestamp TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'ACTIVE' NOT NULL, -- ACTIVE, DISCHARGED, CANCELLED
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexing for fast search, availability aggregations, and concurrent assignment checks
CREATE INDEX IF NOT EXISTS idx_wards_active ON wards(active);
CREATE INDEX IF NOT EXISTS idx_beds_ward ON beds(ward_id);
CREATE INDEX IF NOT EXISTS idx_beds_status ON beds(status);
CREATE INDEX IF NOT EXISTS idx_beds_active ON beds(active);
CREATE INDEX IF NOT EXISTS idx_bed_assignments_bed_status ON bed_assignments(bed_id, status);
CREATE INDEX IF NOT EXISTS idx_bed_assignments_patient ON bed_assignments(patient_identifier);

-- Ensure at database level that no bed can have more than one simultaneous ACTIVE assignment
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_bed_assignment
ON bed_assignments(bed_id)
WHERE status = 'ACTIVE';

-- Audit log migration
INSERT INTO audit_logs (username, action, entity_name, details, ip_address)
VALUES ('SYSTEM', 'MIGRATION_V4', 'DATABASE', 'Applied V4 migration: Created wards, individual beds with unique constraints, and bed_assignments with concurrency enforcement.', '127.0.0.1');
