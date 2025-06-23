-- Script to add 'unconfirmed' status to meeting_status enum
-- This script should be run to update existing database

-- Add 'unconfirmed' value to the meeting_status enum
ALTER TYPE meeting_status ADD VALUE 'unconfirmed' AFTER 'canceled';

-- Update existing meetings to have 'unconfirmed' status if they don't have a status
-- (Optional: only run if you want to set existing meetings to unconfirmed)
-- UPDATE meetings SET status = 'unconfirmed' WHERE status IS NULL;

COMMIT; 