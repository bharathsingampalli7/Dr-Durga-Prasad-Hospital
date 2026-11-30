-- V2__initial_departments_facilities.sql
-- Seed official hospital metadata, departments, and facilities for Dr. Durga Prasad Hospital

-- 1. Initial Roles
INSERT INTO roles (name, description) VALUES
('ROLE_SUPER_ADMIN', 'Platform Super Administrator with full system control'),
('ROLE_HOSPITAL_ADMIN', 'Hospital Administrator for profile, department, and facility management'),
('ROLE_STAFF', 'Hospital operational staff'),
('ROLE_AUDITOR', 'Read-only auditor with access to audit logs and statistics')
ON CONFLICT (name) DO NOTHING;

-- 2. Initial Super Admin user (Password: Admin@DurgaPrasad2026! hashed via BCrypt $2a$10$wK1k6iVj9h...)
-- BCrypt for 'Admin@DurgaPrasad2026!'
INSERT INTO users (username, email, password_hash, full_name, phone_number, is_active)
VALUES (
    'admin',
    'admin@durgaprasadhospital.local',
    '$2a$10$O0FqB/z1z7e1wA3z4Qh9hO43lT7vEwhR9bF5B2zR3C4s9N0vK.V0K',
    'System Administrator',
    NULL,
    TRUE
)
ON CONFLICT (username) DO NOTHING;

-- Assign ROLE_SUPER_ADMIN and ROLE_HOSPITAL_ADMIN to admin
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE u.username = 'admin' AND r.name IN ('ROLE_SUPER_ADMIN', 'ROLE_HOSPITAL_ADMIN')
ON CONFLICT DO NOTHING;

-- 3. Verified Hospital Profile
INSERT INTO hospital_profiles (
    hospital_name,
    hospital_type,
    location_address,
    landmark,
    mandal,
    district,
    state,
    pincode,
    country,
    logo_url,
    existing_records_type,
    status
) VALUES (
    'Dr. Durga Prasad Hospital',
    'Multi-speciality',
    'Near Udupi Hotel, Tuni Mandal, Kakinada District, Andhra Pradesh – 533401, India.',
    'Near Udupi Hotel',
    'Tuni Mandal',
    'Kakinada District',
    'Andhra Pradesh',
    '533401',
    'India',
    NULL,
    'Manual registers',
    'OPERATIONAL'
)
ON CONFLICT DO NOTHING;

-- 4. Initial 10 Departments
INSERT INTO departments (name, display_name, code, description, icon_name, is_active, display_order) VALUES
('General Medicine', 'General Medicine', 'DEPT_GEN_MED', 'Primary and comprehensive adult medical care, diagnostics, and chronic disease management.', 'Stethoscope', TRUE, 1),
('Cardiology', 'Cardiology', 'DEPT_CARDIO', 'Heart care, cardiovascular diagnostics, and heart disease management.', 'HeartPulse', TRUE, 2),
('Orthopedics', 'Orthopedics', 'DEPT_ORTHO', 'Bone, joint, spine, and musculoskeletal care and trauma support.', 'Bone', TRUE, 3),
('Neurology', 'Neurology', 'DEPT_NEURO', 'Diagnosis and treatment of nervous system disorders and neurological health.', 'Brain', TRUE, 4),
('Gynecology', 'Gynecology & Obstetrics', 'DEPT_GYNEC', 'Women''s reproductive health, prenatal, maternity, and wellness care.', 'Users', TRUE, 5),
('General Surgery', 'General Surgery', 'DEPT_SURGERY', 'Elective and urgent surgical care and preoperative/postoperative management.', 'Scissors', TRUE, 6),
('Pediatrics', 'Pediatrics & Child Care', 'DEPT_PEDIA', 'Comprehensive healthcare, immunizations, and developmental monitoring for infants and children.', 'Baby', TRUE, 7),
('Dermatology', 'Dermatology', 'DEPT_DERMA', 'Skin, hair, and nail health, dermatological therapies and diagnostics.', 'Sparkles', TRUE, 8),
('ENT', 'Ear, Nose & Throat (ENT)', 'DEPT_ENT', 'Comprehensive care for disorders of the ear, nose, throat, head, and neck.', 'Activity', TRUE, 9),
('Other', 'Other Specialities', 'DEPT_OTHER', 'Auxiliary clinical consultancies and additional specialized medical services.', 'PlusCircle', TRUE, 10)
ON CONFLICT (name) DO NOTHING;

-- 5. Initial 6 Facilities (Configured Categories - marked pending confirmation)
INSERT INTO facilities (
    name,
    display_name,
    code,
    description,
    icon_name,
    is_configured_category,
    is_confirmed_operational,
    operational_status,
    display_order
) VALUES
('Emergency', 'Emergency & Casualty Services', 'FAC_EMERGENCY', 'Configured category for acute emergency reception and 24x7 trauma stabilization.', 'AlertTriangle', TRUE, FALSE, 'PENDING_VERIFICATION', 1),
('ICU', 'Intensive Care Unit (ICU)', 'FAC_ICU', 'Configured category for high-dependency critical care monitoring.', 'ActivitySquare', TRUE, FALSE, 'PENDING_VERIFICATION', 2),
('Pharmacy', 'In-House Pharmacy', 'FAC_PHARMACY', 'Configured category for dispensing medications and medical supplies.', 'Pill', TRUE, FALSE, 'PENDING_VERIFICATION', 3),
('Operation Theatre', 'Operation Theatre Complex', 'FAC_OT', 'Configured category for surgical interventions and sterilised procedure rooms.', 'ShieldAlert', TRUE, FALSE, 'PENDING_VERIFICATION', 4),
('Blood Bank', 'Blood Bank & Storage', 'FAC_BLOOD_BANK', 'Configured category for blood components and emergency transfusion supply.', 'Droplet', TRUE, FALSE, 'PENDING_VERIFICATION', 5),
('Laboratory', 'Diagnostic Clinical Laboratory', 'FAC_LAB', 'Configured category for pathology, biochemistry, and clinical diagnostics.', 'Microscope', TRUE, FALSE, 'PENDING_VERIFICATION', 6)
ON CONFLICT (name) DO NOTHING;

-- Initial audit log entry
INSERT INTO audit_logs (username, action, entity_name, details, ip_address)
VALUES ('SYSTEM', 'SYSTEM_INIT', 'SYSTEM', 'Platform schema initialized with official hospital profile, 10 initial departments, and 6 configured facilities.', '127.0.0.1');
