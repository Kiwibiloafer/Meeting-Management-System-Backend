const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'meeting_db',
  password: 'postgres',
  port: 5432,
});

async function createDefaultUser() {
  try {
    const email = 'admin@example.com';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const id_department = 1; // pastikan department 'IT' ada
    const id_role = 1;       // pastikan role 'Super Admin' ada
    const name = 'Jamal';
    const phone = '01234567891';
    const status = 'active';

    const query = `
      INSERT INTO users (
        id_department,
        id_role,
        name,
        email,
        password,
        phone,
        status,
        last_login
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
      RETURNING *;
    `;

    const values = [
      id_department,
      id_role,
      name,
      email,
      hashedPassword,
      phone,
      status
    ];

    const result = await pool.query(query, values);
    console.log('Default user created:', result.rows[0]);
  } catch (error) {
    console.error('Error creating default user:', error);
  } finally {
    pool.end();
  }
}

createDefaultUser();
