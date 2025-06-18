-- Migration: Add meeting_attendees table
-- This script adds the missing meeting_attendees table to the existing database

-- Create meeting_attendees table for managing meeting participants
CREATE TABLE IF NOT EXISTS meeting_attendees (
    id_meeting INT REFERENCES meetings(id_meeting) ON DELETE CASCADE,
    id_user INT REFERENCES users(id_user) ON DELETE CASCADE,
    PRIMARY KEY (id_meeting, id_user)
);

-- Add some sample attendees for existing meetings (optional)
-- INSERT INTO meeting_attendees (id_meeting, id_user) VALUES
--     (1, 2), -- Add jimin to Project Kickoff
--     (1, 3), -- Add Jamal to Project Kickoff
--     (2, 1), -- Add Leann to Budget Planning
--     (3, 2); -- Add jimin to Sprint Review 