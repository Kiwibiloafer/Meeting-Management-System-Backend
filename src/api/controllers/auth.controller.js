const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { NIPP, password } = req.body;
    
    const user = await prisma.user.findUnique({
      where: { nipp: parseInt(NIPP) }
    });
    
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    
    // Check user status
    if (user.status !== 'active') {
      return res.status(403).json({ error: "User account is inactive. Please contact administrator." });
    }
    
    // Update last login
    await prisma.user.update({
      where: { id_user: user.id_user },
      data: { last_login: new Date() }
    });
    
    const token = jwt.sign({ id: user.id_user }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Error logging in" });
  }
};

// GET /api/auth/profile
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id_user;
    
    const user = await prisma.user.findUnique({
      where: { id_user: userId },
      select: {
        id_user: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        last_login: true,
        nipp: true,
        id_images: true,
        image: {
          select: {
            id_images: true,
            path: true
          }
        },
        unit: {
          select: {
            name: true
          }
        },
        role: {
          select: {
            role_name: true
          }
        }
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Compose profileImageUrl if image exists
    let profileImageUrl = null;
    if (user.image && user.image.path) {
      const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
      profileImageUrl = `${baseUrl}/images/${user.image.id_images}`;
    }

    res.json({
      ...user,
      profileImageUrl,
    });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ error: "Error fetching profile" });
  }
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, password, NIPP, phone, id_unit, id_role } = req.body;
    
    // Check if NIPP already exists
    const existingUser = await prisma.user.findUnique({
      where: { nipp: parseInt(NIPP) }
    });
    
    if (existingUser) {
      return res.status(400).json({ error: "NIPP already exists" });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = await prisma.user.create({
      data: {
        name,
        nipp: parseInt(NIPP),
        password: hashedPassword,
        phone,
        id_unit: parseInt(id_unit),
        id_role: parseInt(id_role),
        status: 'active'
      }
    });
    
    const token = jwt.sign({ id: newUser.id_user }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Error registering user" });
  }
}; 

// PATCH /api/auth/profile (update own profile picture and name)
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id_user;
    let { name } = req.body;
    let id_images = undefined;
    if (req.file) {
      const image = await prisma.image.create({
        data: { path: req.file.filename },
        select: { id_images: true }
      });
      id_images = image.id_images;
    }
    // Get current user for old image cleanup
    const user = await prisma.user.findUnique({ where: { id_user: userId } });
    const updateData = {};
    if (name) updateData.name = name;
    if (id_images !== undefined) updateData.id_images = id_images;
    const updatedUser = await prisma.user.update({
      where: { id_user: userId },
      data: updateData,
      select: { id_user: true, name: true, id_images: true }
    });
    // Remove old image if replaced
    if (id_images && user.id_images && user.id_images !== id_images) {
      const oldImage = await prisma.image.findUnique({ where: { id_images: user.id_images } });
      if (oldImage) {
        const fs = require('fs');
        const path = require('path');
        const imagePath = path.join(__dirname, '../../../uploads/images', oldImage.path);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
        await prisma.image.delete({ where: { id_images: user.id_images } });
      }
    }
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
}; 

// GET /api/auth/accessible-menus
exports.getAccessibleMenus = async (req, res) => {
  try {
    const userId = req.user.id_user;
    
    // Get user with role
    const user = await prisma.user.findUnique({
      where: { id_user: userId },
      select: {
        id_role: true
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get accessible menus for user's role
    const menus = await prisma.menu.findMany({
      select: {
        id_menu: true,
        menu: true,
        permissions: {
          where: {
            id_role: user.id_role,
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

    // Filter menus that have permissions and map to route names
    const accessibleMenus = menus
      .filter(menu => menu.permissions.length > 0)
      .map(menu => {
        // Map menu names to route paths
        const menuToRoute = {
          'dashboard': '/dashboard',
          'users': '/users',
          'roles': '/roles',
          'units': '/units',
          'facilities': '/facilities',
          'locations': '/locations',
          'rooms': '/rooms',
          'meeting rooms': '/meetingrooms',
          'meeting schedule': '/meetingschedule',
          'meeting approval': '/meetingapproval',
          'landing': '/landingpage'
        };
        
        return {
          id_menu: menu.id_menu,
          menu: menu.menu,
          route: menuToRoute[menu.menu.toLowerCase()] || null,
          permissions: menu.permissions[0]
        };
      })
      .filter(menu => menu.route !== null); // Only return menus with valid routes

    res.json({ accessibleMenus });
  } catch (error) {
    console.error("Error fetching accessible menus:", error);
    res.status(500).json({ error: "Error fetching accessible menus" });
  }
}; 