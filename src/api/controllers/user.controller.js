const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);

// GET /api/users
exports.getAllUsers = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    let result;
    if (permission.view_data === 3) {
      result = await pool.query(`
        SELECT 
          u.id_user,
          u.name,
          u.email,
          u.phone,
          u.status,
          u.last_login,
          u.NIPP,
          d.name as department_name,
          r.role_name as role_name
        FROM users u
        LEFT JOIN departments d ON u.id_department = d.id_department
        LEFT JOIN roles r ON u.id_role = r.id_role
        WHERE u.id_user = $1
        ORDER BY u.name ASC
      `, [req.user.id_user]);
    } else if (permission.view_data === 2) {
      result = await pool.query(`
        SELECT 
          u.id_user,
          u.name,
          u.email,
          u.phone,
          u.status,
          u.last_login,
          u.NIPP,
          d.name as department_name,
          r.role_name as role_name
        FROM users u
        LEFT JOIN departments d ON u.id_department = d.id_department
        LEFT JOIN roles r ON u.id_role = r.id_role
        ORDER BY u.name ASC
      `);
    } else {
      return res.status(403).json({ error: 'No view permission' });
    }
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

// GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }
    // First check if user exists
    const userCheckResult = await pool.query('SELECT id_user FROM users WHERE id_user = $1', [userId]);
    if (userCheckResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    // Then get full user details with joins
    const userResult = await pool.query(
      `SELECT 
        u.id_user,
        u.name,
        u.email,
        u.id_department,
        u.id_role,
        u.status,
        u.last_login,
        u.NIPP,
        u.phone,
        d.name as department_name,
        r.role_name as role_name
       FROM users u 
       LEFT JOIN departments d ON u.id_department = d.id_department 
       LEFT JOIN roles r ON u.id_role = r.id_role 
       WHERE u.id_user = $1`,
      [userId]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(userResult.rows[0]);
  } catch (error) {
    console.error('Error in GET /api/users/:id:', error);
    res.status(500).json({ 
      error: 'Failed to fetch user',
      details: error.message 
    });
  }
};

// POST /api/users
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, phone, id_department, id_role, NIPP } = req.body;
    if (!name || !email || !password || !phone || !id_department || !id_role || !NIPP) {
      return res.status(400).json({ error: "All fields are required" });
    }
    // Check if email already exists
    const emailCheck = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ error: "Email already exists" });
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    // Create user
    const result = await pool.query(
      `INSERT INTO users 
       (name, email, password, phone, id_department, id_role, NIPP, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'active') 
       RETURNING id_user, name, email, phone, id_department, id_role, NIPP, status`,
      [name, email, hashedPassword, phone, id_department, id_role, NIPP]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
};

// PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    let userCheckResult;
    if (permission.modify_data === 3) {
      if (userId !== req.user.id_user) {
        return res.status(403).json({ error: 'No modify permission for other user' });
      }
      userCheckResult = await pool.query('SELECT id_user FROM users WHERE id_user = $1', [userId]);
    } else if (permission.modify_data === 2) {
      userCheckResult = await pool.query('SELECT id_user FROM users WHERE id_user = $1', [userId]);
    } else {
      return res.status(403).json({ error: 'No modify permission' });
    }
    if (userCheckResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { name, email, password, id_department, id_role, status, NIPP, phone } = req.body;
    // Check if email is already taken by another user
    if (email) {
      const emailCheckResult = await pool.query(
        'SELECT id_user FROM users WHERE email = $1 AND id_user != $2',
        [email, userId]
      );
      if (emailCheckResult.rows.length > 0) {
        return res.status(400).json({ error: 'Email already taken' });
      }
    }
    // Prepare update data
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;
    if (name) {
      updateFields.push(`name = $${paramCount}`);
      updateValues.push(name);
      paramCount++;
    }
    if (email) {
      updateFields.push(`email = $${paramCount}`);
      updateValues.push(email);
      paramCount++;
    }
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateFields.push(`password = $${paramCount}`);
      updateValues.push(hashedPassword);
      paramCount++;
    }
    if (id_department) {
      updateFields.push(`id_department = $${paramCount}`);
      updateValues.push(id_department);
      paramCount++;
    }
    if (id_role) {
      updateFields.push(`id_role = $${paramCount}`);
      updateValues.push(id_role);
      paramCount++;
    }
    if (status !== undefined) {
      updateFields.push(`status = $${paramCount}`);
      updateValues.push(status);
      paramCount++;
    }
    if (NIPP) {
      updateFields.push(`NIPP = $${paramCount}`);
      updateValues.push(NIPP);
      paramCount++;
    }
    if (phone) {
      updateFields.push(`phone = $${paramCount}`);
      updateValues.push(phone);
      paramCount++;
    }
    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    // Add user ID to the end of values array
    updateValues.push(userId);
    // Construct and execute update query
    const updateQuery = `
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id_user = $${paramCount}
      RETURNING id_user, name, email, id_department, id_role, status, NIPP, phone
    `;
    const updateResult = await pool.query(updateQuery, updateValues);
    if (updateResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({
      message: 'User updated successfully',
      user: updateResult.rows[0]
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ 
      error: 'Failed to update user',
      details: error.message 
    });
  }
};

// DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    let userCheckResult;
    if (permission.remove_data === 3) {
      if (userId !== req.user.id_user) {
        return res.status(403).json({ error: 'No remove permission for other user' });
      }
      userCheckResult = await pool.query('SELECT id_user FROM users WHERE id_user = $1', [userId]);
    } else if (permission.remove_data === 2) {
      userCheckResult = await pool.query('SELECT id_user FROM users WHERE id_user = $1', [userId]);
    } else {
      return res.status(403).json({ error: 'No remove permission' });
    }
    if (userCheckResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Check if user has associated meetings
    const meetingsCheck = await pool.query('SELECT COUNT(*) as meeting_count FROM meetings WHERE id_user = $1', [userId]);
    const meetingCount = parseInt(meetingsCheck.rows[0].meeting_count);
    
    if (meetingCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete user', 
        message: `This user has ${meetingCount} associated meeting(s). Please delete or reassign the meetings first.` 
      });
    }
    
    // If no meetings, proceed with deletion
    await pool.query('DELETE FROM users WHERE id_user = $1', [userId]);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
}; 