CREATE TABLE IF NOT EXISTS students (
 id SERIAL PRIMARY KEY,
 full_name VARCHAR(100) NOT NULL,
 email VARCHAR(255) NOT NULL UNIQUE,
 course VARCHAR(80) NOT NULL,
 semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 12),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_students_full_name ON students (full_name);
CREATE INDEX IF NOT EXISTS idx_students_course ON students (course);

