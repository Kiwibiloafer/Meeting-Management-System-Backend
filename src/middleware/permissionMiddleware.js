const prisma = require('../config/prisma');

function checkPermission(action) {
  return async (req, res, next) => {
    try {
      // DEBUG: Log user info
      console.log('USER DEBUG', req.user);
      const { id_role } = req.user;
      // Skip permission check for non-menu endpoints
      if (
        req.baseUrl.includes('/api/menu/permissions') ||
        req.baseUrl.includes('/api/menu/sidebar') ||
        req.baseUrl.includes('/api/auth/accessible-menus')
      ) {
        return next();
      }
      // Ambil segment kedua setelah /api/ (misal: /api/users -> 'users')
      const segments = req.baseUrl.split('/');
      let menuName = segments[2];

      // DEBUG LOG
      console.log('PERMISSION DEBUG', { id_role, menuName });

      // Check permission in database (try raw, then with dashes replaced by spaces)
      let permission = await prisma.permission.findFirst({
        where: {
          id_role: id_role,
          menu: {
            menu: menuName
          }
        }
      });
      if (!permission && menuName.includes('-')) {
        const altMenuName = menuName.replace(/-/g, ' ');
        permission = await prisma.permission.findFirst({
          where: {
            id_role: id_role,
            menu: {
              menu: altMenuName
            }
          }
        });
      }

      // DEBUG LOG
      console.log('PERMISSION QUERY RESULT', permission);

      if (!permission) {
        return res.status(403).json({ 
          error: 'No permission for this menu',
          errorType: 'NO_PERMISSION',
          menuName: menuName
        });
      }

      // Check specific action permission
      switch (action) {
        case 'view':
          if (permission.view_data === 1) {
            return res.status(403).json({ 
              error: 'No view permission',
              errorType: 'NO_VIEW_PERMISSION',
              menuName: menuName
            });
          }
          // Simpan permission ke req untuk filtering di controller
          req.permission = permission;
          break;
        case 'add':
          if (!permission.add_data) {
            return res.status(403).json({ 
              error: 'No add permission',
              errorType: 'NO_ADD_PERMISSION',
              menuName: menuName
            });
          }
          req.permission = permission;
          break;
        case 'modify':
          if (permission.modify_data === 1) {
            return res.status(403).json({ 
              error: 'No modify permission',
              errorType: 'NO_MODIFY_PERMISSION',
              menuName: menuName
            });
          }
          req.permission = permission;
          break;
        case 'remove':
          if (permission.remove_data === 1) {
            return res.status(403).json({ 
              error: 'No remove permission',
              errorType: 'NO_REMOVE_PERMISSION',
              menuName: menuName
            });
          }
          req.permission = permission;
          break;
        default:
          return res.status(400).json({ error: 'Invalid action' });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({ 
        error: 'Permission check failed',
        errorType: 'PERMISSION_CHECK_ERROR'
      });
    }
  };
}

function checkAddOrModifyPermission() {
  return async (req, res, next) => {
    try {
      // DEBUG: Log user info
      console.log('USER DEBUG', req.user);
      const { id_role } = req.user;
      // Skip permission check for non-menu endpoints
      if (
        req.baseUrl.includes('/api/menu/permissions') ||
        req.baseUrl.includes('/api/menu/sidebar')
      ) {
        return next();
      }
      // Ambil segment kedua setelah /api/ (misal: /api/users -> 'users')
      const segments = req.baseUrl.split('/');
      let menuName = segments[2];

      // DEBUG LOG
      console.log('PERMISSION DEBUG', { id_role, menuName });

      // Check permission in database (try raw, then with dashes replaced by spaces)
      let permission = await prisma.permission.findFirst({
        where: {
          id_role: id_role,
          menu: {
            menu: menuName
          }
        }
      });
      if (!permission && menuName.includes('-')) {
        const altMenuName = menuName.replace(/-/g, ' ');
        permission = await prisma.permission.findFirst({
          where: {
            id_role: id_role,
            menu: {
              menu: altMenuName
            }
          }
        });
      }

      // DEBUG LOG
      console.log('PERMISSION QUERY RESULT', permission);

      if (!permission) {
        return res.status(403).json({ error: 'No permission for this menu' });
      }

      // Check if user has either add or modify permission
      const hasAddPermission = permission.add_data === true;
      const hasModifyPermission = permission.modify_data === 2 || permission.modify_data === 3;

      if (!hasAddPermission && !hasModifyPermission) {
        return res.status(403).json({ error: 'No add or modify permission' });
      }

      // Simpan permission ke req untuk filtering di controller
      req.permission = permission;
      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({ error: 'Permission check failed' });
    }
  };
}

module.exports = { checkPermission, checkAddOrModifyPermission }; 