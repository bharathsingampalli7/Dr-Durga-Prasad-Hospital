-- V5__fix_admin_password_hash.sql
-- Update admin password hash to valid 60-character BCrypt hash for 'Admin@DurgaPrasad2026!'

UPDATE users
SET password_hash = '$2a$10$IoHZ8j46YGcPC//HDLby4ORSxfQFn8vPr/vna0DW9/2thXh7rjN2.'
WHERE username = 'admin';
