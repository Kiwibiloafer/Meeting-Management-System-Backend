-- Create departments table
CREATE TABLE IF NOT EXISTS departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT
);

-- Create roles table
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    role_name VARCHAR(100) NOT NULL
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    id_department INT REFERENCES departments(id),
    id_role INT REFERENCES roles(id),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    status VARCHAR(50),
    last_login TIMESTAMP
);

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    capacity INT NOT NULL,
    location VARCHAR(255),
    facilities TEXT,
    status VARCHAR(100)
);

-- Create meetings table
CREATE TABLE IF NOT EXISTS meetings (
    id SERIAL PRIMARY KEY,
    id_room INT REFERENCES rooms(id),
    id_user_organizer INT REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_datetime TIMESTAMP NOT NULL,
    end_datetime TIMESTAMP NOT NULL,
    status VARCHAR(50)
);

-- Create meeting_attendees table
CREATE TABLE IF NOT EXISTS meeting_attendees (
    id_meeting INT REFERENCES meetings(id),
    id_user INT REFERENCES users(id),
    PRIMARY KEY (id_meeting, id_user)
);

-- Insert default department
INSERT INTO departments (name, description) 
VALUES ('IT', 'Information Technology Department') 
ON CONFLICT DO NOTHING;

-- Insert default roles
INSERT INTO roles (role_name) 
VALUES ('Super Admin'), ('Admin'), ('User') 
ON CONFLICT DO NOTHING; 