DROP TABLE IF EXISTS registrations, events, categories, users CASCADE;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(10) NOT NULL CHECK (role IN ('ADMIN','STUDENT','TEACHER')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE,
  slug VARCHAR(60) NOT NULL UNIQUE
);
CREATE TABLE events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  category_id INT NOT NULL REFERENCES categories(id),
  start_at TIMESTAMPTZ NOT NULL,
  location VARCHAR(160) NOT NULL,
  modality VARCHAR(12) NOT NULL CHECK (modality IN ('PRESENCIAL','VIRTUAL','HIBRIDO')),
  capacity INT NOT NULL CHECK (capacity > 0),
  status VARCHAR(10) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','PUBLISHED','CANCELLED','FINISHED')),
  image_url VARCHAR(255),
  organizer VARCHAR(120),
  audience VARCHAR(160),
  duration_minutes INT,
  agenda JSONB NOT NULL DEFAULT '[]',
  speakers JSONB NOT NULL DEFAULT '[]',
  created_by INT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE registrations (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id),
  event_id INT NOT NULL REFERENCES events(id),
  status VARCHAR(10) NOT NULL DEFAULT 'CONFIRMED' CHECK (status IN ('CONFIRMED','CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, event_id)
);
CREATE INDEX idx_events_start ON events(start_at);
CREATE INDEX idx_reg_event ON registrations(event_id);
