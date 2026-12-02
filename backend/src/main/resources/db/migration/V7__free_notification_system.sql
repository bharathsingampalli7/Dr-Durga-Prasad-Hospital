-- V7__free_notification_system.sql
-- 100% Free In-App & Browser Push Notification System (English & Telugu)

CREATE TABLE IF NOT EXISTS notification_logs (
    id BIGSERIAL PRIMARY KEY,
    appointment_id BIGINT,
    appointment_code VARCHAR(30),
    event_type VARCHAR(40) NOT NULL,
    recipient_role VARCHAR(30) NOT NULL,
    channel VARCHAR(30) NOT NULL DEFAULT 'IN_APP',
    title VARCHAR(200) NOT NULL,
    message_en TEXT NOT NULL,
    message_te TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'SENT',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notif_role_read ON notification_logs(recipient_role, is_read);
CREATE INDEX IF NOT EXISTS idx_notif_created ON notification_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS notification_settings (
    id BIGSERIAL PRIMARY KEY,
    default_language VARCHAR(10) NOT NULL DEFAULT 'EN',
    enable_browser_push BOOLEAN NOT NULL DEFAULT TRUE,
    enable_in_app_admin BOOLEAN NOT NULL DEFAULT TRUE,
    enable_in_app_reception BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO notification_settings (default_language, enable_browser_push, enable_in_app_admin, enable_in_app_reception)
SELECT 'EN', TRUE, TRUE, TRUE
WHERE NOT EXISTS (SELECT 1 FROM notification_settings);
