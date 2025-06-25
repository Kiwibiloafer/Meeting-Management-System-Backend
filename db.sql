-- ENUM untuk status user
CREATE TYPE user_status AS ENUM ('active', 'inactive');

-- ENUM untuk status ruangan
CREATE TYPE room_status AS ENUM ('available', 'unavailable');

-- ENUM untuk status meeting
CREATE TYPE meeting_status AS ENUM ('confirmed', 'canceled', 'unconfirmed');

CREATE TABLE departments (
    id_department SERIAL PRIMARY KEY,
    name VARCHAR(100),
    description TEXT
);

INSERT INTO departments (name, description) VALUES
('IT', 'Handles all IT-related issues'),
('HR', 'Human Resources and recruitment'),
('Finance', 'Handles financial operations');

CREATE TABLE roles (
    id_role SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE
);

INSERT INTO roles (role_name) VALUES
('admin'),
('super admin'),
('PIC');

CREATE TABLE facilities (
    id_facilities SERIAL PRIMARY KEY,
    name VARCHAR(100)
);

INSERT INTO facilities (name) VALUES
('Projector'),
('Whiteboard'),
('Video Conference'),
('AC');

CREATE TABLE location (
    id_location SERIAL PRIMARY KEY,
    location VARCHAR(100) UNIQUE
);

INSERT INTO location (location) VALUES
('1st Floor'),
('2nd Floor'),
('3rd Floor');

CREATE TABLE rooms (
    id_room SERIAL PRIMARY KEY,
    id_facilities INT REFERENCES facilities(id_facilities),
    name VARCHAR(100),
    capacity INT,
    id_location INT REFERENCES location(id_location),
    status room_status
);

INSERT INTO rooms (id_facilities, name, capacity, id_location, status) VALUES
(1, 'Meeting Room A', 10, 2, 'available'),
(2, 'Meeting Room B', 20, 3, 'available'),
(3, 'Meeting Room C', 15, 1, 'unavailable');

CREATE TABLE users (
    id_user SERIAL PRIMARY KEY,
    id_department INT REFERENCES departments(id_department),
    id_role INT REFERENCES roles(id_role),
    name VARCHAR(100),
    NIPP INT,
    username VARCHAR(50),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(100),
    phone VARCHAR(20),
    status user_status,
    last_login TIMESTAMP
);

-- admin user
INSERT INTO users (id_department, id_role, name, NIPP, username, email, password, phone, status, last_login) VALUES
(1, 1, 'Leann Nataly ', 1001, 'leann', 'leann@gmail.com', 'lean123', '081294302419', 'active', NOW());

-- super admin user
INSERT INTO users (id_department, id_role, name, NIPP, username, email, password, phone, status, last_login) VALUES
(2, 2, 'jimin', 1002, 'jimin', 'jimin@gmail.com', 'jimin123', '081294302419', 'active', NOW());

-- PIC user (status will be inactive due to role rule)
INSERT INTO users (id_department, id_role, name, NIPP, username, email, password, phone, status, last_login) VALUES
(3, 3, 'Jamal', 1003, 'jamal', 'jamal@gmail.com', 'jamal123', '083456789012', 'inactive', NOW());

CREATE TABLE meetings (
    id_meeting SERIAL PRIMARY KEY,
    id_user INT REFERENCES users(id_user),
    id_room INT REFERENCES rooms(id_room),
    title VARCHAR(200),
    description TEXT,
    start_datetime TIMESTAMP,
    end_datetime TIMESTAMP,
    status meeting_status
);

INSERT INTO meetings (id_user, id_room, title, description, start_datetime, end_datetime, status) VALUES
(1, 1, 'Project Kickoff', 'Initial kickoff meeting for the new project.', '2025-06-17 09:00:00', '2025-06-17 10:00:00', 'confirmed'),
(2, 2, 'Budget Planning', 'Planning Q3 budget.', '2025-06-18 14:00:00', '2025-06-18 15:30:00', 'canceled'),
(1, 2, 'Sprint Review', 'Review of sprint 10.', '2025-06-19 10:00:00', '2025-06-19 11:00:00', 'confirmed');

-- Create meeting_attendees table for managing meeting participants
CREATE TABLE meeting_attendees (
    id_meeting INT REFERENCES meetings(id_meeting) ON DELETE CASCADE,
    id_user INT REFERENCES users(id_user) ON DELETE CASCADE,
    PRIMARY KEY (id_meeting, id_user)
);

CREATE OR REPLACE FUNCTION set_pic_inactive()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT role_name FROM roles WHERE id_role = NEW.id_role) = 'PIC' THEN
        NEW.status := 'inactive';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_pic_inactive
BEFORE INSERT OR UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_pic_inactive();