const { Pool } = require('pg');
const constants = require('../config/constants');
const pool = new Pool(constants.DB_CONFIG);

const getUserMenu = async (req, res) => {
  try {
    const { id_role } = req.user;

    const result = await pool.query(
      `SELECT m.id_menu, m.menu, 
              p.add_data, p.view_data, p.modify_data, p.remove_data
       FROM menu m
       LEFT JOIN permission p ON m.id_menu = p.id_menu
       WHERE p.id_role = $1 AND p.view_data = true
       ORDER BY m.id_menu`,
      [id_role]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching user menu:', error);
    res.status(500).json({ error: 'Failed to fetch user menu' });
  }
};

const getAllMenus = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM menu ORDER BY id_menu');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching all menus:', error);
    res.status(500).json({ error: 'Failed to fetch menus' });
  }
};

const getUserPermissions = async (req, res) => {
  try {
    const { id_role } = req.params;

    const result = await pool.query(
      `SELECT m.id_menu, m.menu, 
              p.add_data, p.view_data, p.modify_data, p.remove_data
       FROM menu m
       LEFT JOIN permission p ON m.id_menu = p.id_menu AND p.id_role = $1
       ORDER BY m.id_menu`,
      [id_role]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching user permissions:', error);
    res.status(500).json({ error: 'Failed to fetch permissions' });
  }
};

const updateUserPermissions = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_role } = req.params;
    const { permissions } = req.body;

    await client.query('BEGIN');

    // Delete existing permissions
    await client.query('DELETE FROM permission WHERE id_role = $1', [id_role]);

    // Insert new permissions
    for (const perm of permissions) {
      await client.query(
        `INSERT INTO permission 
         (id_menu, id_role, add_data, view_data, modify_data, remove_data)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          perm.id_menu,
          id_role,
          perm.add_data,
          perm.view_data,
          perm.modify_data,
          perm.remove_data,
        ]
      );
    }

    await client.query('COMMIT');
    res.json({ message: 'Permissions updated successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating permissions:', error);
    res.status(500).json({ error: 'Failed to update permissions' });
  } finally {
    client.release();
  }
};

module.exports = {
  getUserMenu,
  getAllMenus,
  getUserPermissions,
  updateUserPermissions,
}; 