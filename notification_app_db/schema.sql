-- AFFORDMED Notification System Database Schema
-- Compatible with PostgreSQL 14+

CREATE TABLE IF NOT EXISTS students (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255)        NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    mobile_no   VARCHAR(20),
    roll_no     VARCHAR(50) UNIQUE  NOT NULL,
    github      VARCHAR(255),
    created_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

CREATE TYPE notification_type AS ENUM ('Event', 'Result', 'Placement', 'Farewell');

CREATE TABLE IF NOT EXISTS notifications (
    id                  UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    type                notification_type NOT NULL,
    message             TEXT            NOT NULL,
    result              VARCHAR(255),
    is_read             BOOLEAN         NOT NULL DEFAULT FALSE,
    student_id          INT             NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- Index for the core query: unread notifications per student sorted by date
CREATE INDEX IF NOT EXISTS idx_notifications_student_unread
    ON notifications (student_id, is_read, created_at ASC)
    WHERE is_read = FALSE;

-- Index for filtering by type
CREATE INDEX IF NOT EXISTS idx_notifications_type
    ON notifications (type);

-- Index covering student + type for filtered queries
CREATE INDEX IF NOT EXISTS idx_notifications_student_type
    ON notifications (student_id, type, created_at DESC);

-- Partial index for quick unread count per student
CREATE INDEX IF NOT EXISTS idx_notifications_unread_count
    ON notifications (student_id)
    WHERE is_read = FALSE;
