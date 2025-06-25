const { Pool } = require('pg');
const constants = require('../../config/constants');

const pool = new Pool(constants.DB_CONFIG);

exports.getUpcomingMeetings = async (req, res) => {
  try {
    const query = `
      SELECT m.*, r.name as room_name, u.name as organizer_name
      FROM meetings m
      JOIN rooms r ON m.id_room = r.id_room
      JOIN users u ON m.id_user = u.id_user
      WHERE m.start_datetime > NOW()
      AND m.status = 'confirmed'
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
      JOIN rooms r ON m.id_room = r.id_room
      JOIN users u ON m.id_user = u.id_user
      WHERE DATE(m.start_datetime) = CURRENT_DATE
      AND m.status = 'confirmed'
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
      SELECT r.*, l.location as location_name,
             COALESCE(STRING_AGG(f.name, ', '), 'No facilities') as facility_name
      FROM rooms r
      LEFT JOIN location l ON r.id_location = l.id_location
      LEFT JOIN facilities f ON f.id_facilities::TEXT = ANY(
        string_to_array(REPLACE(r.id_facilities, ' ', ''), ',')
      )
      WHERE r.status = 'available'
      AND NOT EXISTS (
        SELECT 1 FROM meetings m
        WHERE m.id_room = r.id_room
        AND m.status = 'confirmed'
        AND NOW() BETWEEN m.start_datetime AND m.end_datetime
      )
      GROUP BY r.id_room, r.id_facilities, r.name, r.capacity, r.id_location, l.location, r.status
      ORDER BY r.name ASC
    `;
    const result = await pool.query(query);
    res.json(result.rows.map(room => ({
      ...room,
      location: room.location_name,
      location_name: undefined
    })));
  } catch (error) {
    console.error('Error fetching available rooms:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}; 