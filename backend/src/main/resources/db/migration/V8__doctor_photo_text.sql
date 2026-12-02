-- V8__doctor_photo_text.sql
-- Allow storing base64 data URLs or long URLs in doctors.photograph_url

ALTER TABLE doctors ALTER COLUMN photograph_url TYPE TEXT;
