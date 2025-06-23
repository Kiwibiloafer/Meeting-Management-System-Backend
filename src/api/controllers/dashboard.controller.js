const { Pool } = require('pg');
const constants = require('../../../src/config/constants');

const pool = new Pool(constants.DB_CONFIG);

exports.getUpcomingMeetings = async (req, res) => {
  try {
    const query = `
      SELECT m.*, r.name as room_name, u.name as organizer_name
      FROM meetings m
      JOIN rooms r ON m.id_room = r.id
      JOIN users u ON m.id_user_organizer = u.id
      WHERE m.start_datetime > NOW()
      AND m.status = 'Confirmed'
      ORDER BY m.start_datetime ASC
      LIMIT 5
    `;
    
    console.log('Executing upcoming meetings query...');
    const result = await pool.query(query);
    console.log('Query result:', result.rows);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching upcoming meetings:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getTodayMeetings = async (req, res) => {
  try {
    const query = `
      SELECT m.*, r.name as room_name, u.name as organizer_name
      FROM meetings m
      JOIN rooms r ON m.id_room = r.id
      JOIN users u ON m.id_user_organizer = u.id
      WHERE DATE(m.start_datetime) = CURRENT_DATE
      AND m.status = 'Confirmed'
      ORDER BY m.start_datetime ASC
    `;
    
    console.log('Executing today\'s meetings query...');
    const result = await pool.query(query);
    console.log('Query result:', result.rows);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching today\'s meetings:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getAvailableRooms = async (req, res) => {
  try {
    const query = `
      SELECT r.*
      FROM rooms r
      WHERE r.status = 'Available'
      AND NOT EXISTS (
        SELECT 1 FROM meetings m
        WHERE m.id_room = r.id
        AND m.status = 'Confirmed'
        AND NOW() BETWEEN m.start_datetime AND m.end_datetime
      )
    `;
    
    console.log('Executing available rooms query...');
    const result = await pool.query(query);
    console.log('Query result:', result.rows);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching available rooms:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}; 