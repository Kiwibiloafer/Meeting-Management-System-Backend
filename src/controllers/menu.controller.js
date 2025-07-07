const prisma = require('../config/prisma');

const getUserMenu = async (req, res) => {
  try {
    const { id_role } = req.user;

    const menus = await prisma.menu.findMany({
      select: {
        id_menu: true,
        menu: true,
        permissions: {
          where: {
            id_role: id_role,
            view_data: {
              gt: 1
            }
          },
          select: {
            add_data: true,
            view_data: true,
            modify_data: true,
            remove_data: true
          }
        }
      },
      orderBy: {
        id_menu: 'asc'
      }
    });

    // Filter menus that have permissions
    const filteredMenus = menus.filter(menu => menu.permissions.length > 0);

    res.json(filteredMenus);
  } catch (error) {
    console.error('Error fetching user menu:', error);
    res.status(500).json({ error: 'Failed to fetch user menu' });
  }
};

const getAllMenus = async (req, res) => {
  try {
    const menus = await prisma.menu.findMany({
      orderBy: {
        id_menu: 'asc'
      }
    });
    res.json(menus);
  } catch (error) {
    console.error('Error fetching all menus:', error);
    res.status(500).json({ error: 'Failed to fetch menus' });
  }
};

const getUserPermissions = async (req, res) => {
  try {
    const { id_role } = req.params;

    const menus = await prisma.menu.findMany({
      select: {
        id_menu: true,
        menu: true,
        permissions: {
          where: {
            id_role: parseInt(id_role)
          },
          select: {
            add_data: true,
            view_data: true,
            modify_data: true,
            remove_data: true
          }
        }
      },
      orderBy: {
        id_menu: 'asc'
      }
    });

    // Pastikan setiap menu punya objek permission (default jika tidak ada)
    const result = menus.map(menu => {
      const perm = menu.permissions[0] || {
        add_data: false,
        view_data: 1,
        modify_data: 1,
        remove_data: 1
      };
      return {
        id_menu: menu.id_menu,
        menu: menu.menu,
        ...perm
      };
    });

    res.json(result);
  } catch (error) {
    console.error('Error fetching user permissions:', error);
    res.status(500).json({ error: 'Failed to fetch permissions' });
  }
};

const updateUserPermissions = async (req, res) => {
  try {
    const { id_role } = req.params;
    const { permissions } = req.body;

    // Delete existing permissions
    await prisma.permission.deleteMany({
      where: {
        id_role: parseInt(id_role)
      }
    });

    // Insert new permissions
    const permissionData = permissions.map(perm => ({
      id_menu: parseInt(perm.id_menu),
      id_role: parseInt(id_role),
      add_data: perm.add_data,
      view_data: perm.view_data,
      modify_data: perm.modify_data,
      remove_data: perm.remove_data
    }));

    await prisma.permission.createMany({
      data: permissionData
    });

    res.json({ message: 'Permissions updated successfully' });
  } catch (error) {
    console.error('Error updating permissions:', error);
    res.status(500).json({ error: 'Failed to update permissions' });
  }
};

module.exports = {
  getUserMenu,
  getAllMenus,
  getUserPermissions,
  updateUserPermissions,
}; 