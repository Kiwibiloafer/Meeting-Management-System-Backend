-- Script to remove id_pic column from meetings table
-- This script should be run after updating the application code

-- First, drop the foreign key constraint if it exists
ALTER TABLE meetings DROP CONSTRAINT IF EXISTS meetings_id_pic_fkey;

-- Remove the id_pic column
ALTER TABLE meetings DROP COLUMN IF EXISTS id_pic;

-- Update any existing meetings to ensure they have valid data
-- (This is optional since we're removing the column entirely)

COMMIT; 