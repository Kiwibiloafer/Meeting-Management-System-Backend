const bcrypt = require('bcrypt');
const prisma = require('../../config/prisma');

// GET /api/users
exports.getAllUsers = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    
    let users;
    if (permission.view_data === 3) {
      // Only self
      users = await prisma.user.findMany({
        where: {
          id_user: req.user.id_user
        },
        select: {
          id_user: true,
          name: true,
          email: true,
          phone: true,
          status: true,
          last_login: true,
          nipp: true,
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
        },
        orderBy: {
          name: 'asc'
        }
      });
    } else if (permission.view_data === 2) {
      // Everyone
      users = await prisma.user.findMany({
        select: {
          id_user: true,
          name: true,
          email: true,
          phone: true,
          status: true,
          last_login: true,
          nipp: true,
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
        },
        orderBy: {
          name: 'asc'
        }
      });
    } else {
      return res.status(403).json({ error: 'No view permission' });
    }

    // Transform data to match expected format
    const transformedUsers = users.map(user => ({
      id_user: user.id_user,
      name: user.name,
      email: user.email,
      phone: user.phone,
      status: user.status,
      last_login: user.last_login,
      NIPP: user.nipp,
      unit_name: user.unit?.name,
      role_name: user.role?.role_name
    }));

    res.json(transformedUsers);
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

    const user = await prisma.user.findUnique({
      where: {
        id_user: userId
      },
      select: {
        id_user: true,
        name: true,
        email: true,
        id_unit: true,
        id_role: true,
        status: true,
        last_login: true,
        nipp: true,
        phone: true,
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
      return res.status(404).json({ error: 'User not found' });
    }

    // Transform data to match expected format
    const transformedUser = {
      id_user: user.id_user,
      name: user.name,
      email: user.email,
      id_unit: user.id_unit,
      id_role: user.id_role,
      status: user.status,
      last_login: user.last_login,
      NIPP: user.nipp,
      phone: user.phone,
      unit_name: user.unit?.name,
      role_name: user.role?.role_name,
      id_images: user.id_images,
      image: user.image
    };

    res.json(transformedUser);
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
    const { name, email, password, phone, id_unit, id_role, NIPP, id_images } = req.body;
    console.log('DEBUG: Received data:', { name, email, phone, id_unit, id_role, NIPP, id_images });
    
    if (!name || !email || !password || !phone || !id_unit || !id_role || !NIPP) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Validate NIPP format
    const nippNumber = parseInt(NIPP);
    if (isNaN(nippNumber)) {
      return res.status(400).json({ error: "NIPP must be a valid number" });
    }

    // Check if email already exists
    const existingUserByEmail = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUserByEmail) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // Check if NIPP already exists
    const existingUserByNIPP = await prisma.user.findUnique({
      where: { nipp: nippNumber }
    });

    if (existingUserByNIPP) {
      return res.status(400).json({ error: "NIPP already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log('DEBUG: About to create user with data:', {
      name,
      email,
      phone,
      id_unit: parseInt(id_unit),
      id_role: parseInt(id_role),
      nipp: nippNumber,
      status: 'active',
      id_images: id_images ? parseInt(id_images) : null
    });

    // Create user
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        id_unit: parseInt(id_unit),
        id_role: parseInt(id_role),
        nipp: nippNumber,
        status: 'active',
        id_images: id_images ? parseInt(id_images) : null
      },
      select: {
        id_user: true,
        name: true,
        email: true,
        phone: true,
        id_unit: true,
        id_role: true,
        nipp: true,
        status: true,
        id_images: true
      }
    });

    console.log('DEBUG: User created successfully:', newUser);

    // Transform data to match expected format
    const transformedUser = {
      id_user: newUser.id_user,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      id_unit: newUser.id_unit,
      id_role: newUser.id_role,
      NIPP: newUser.nipp,
      status: newUser.status,
      id_images: newUser.id_images
    };

    res.status(201).json(transformedUser);
  } catch (error) {
    console.error("Error creating user:", error);
    console.error("Error details:", {
      code: error.code,
      meta: error.meta,
      message: error.message
    });
    
    // Handle specific Prisma errors
    if (error.code === 'P2002') {
      if (error.meta?.target?.includes('email')) {
        return res.status(400).json({ error: "Email already exists" });
      } else if (error.meta?.target?.includes('nipp')) {
        return res.status(400).json({ error: "NIPP already exists" });
      } else if (error.meta?.target?.includes('id_user')) {
        return res.status(500).json({ error: "Database error: ID conflict. Please try again." });
      }
    }
    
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

    // Check if user exists and permission
    let userCheck;
    if (permission.modify_data === 3) {
      if (userId !== req.user.id_user) {
        return res.status(403).json({ error: 'No modify permission for other user' });
      }
      userCheck = await prisma.user.findUnique({
        where: { id_user: userId }
      });
    } else if (permission.modify_data === 2) {
      userCheck = await prisma.user.findUnique({
        where: { id_user: userId }
      });
    } else {
      return res.status(403).json({ error: 'No modify permission' });
    }

    if (!userCheck) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { name, email, password, id_unit, id_role, status, NIPP, phone, id_images } = req.body;

    // Check if email is already taken by another user
    if (email) {
      const emailCheck = await prisma.user.findFirst({
        where: {
          email,
          id_user: { not: userId }
        }
      });
      if (emailCheck) {
        return res.status(400).json({ error: 'Email already taken' });
      }
    }

    // Prepare update data
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }
    if (id_unit) updateData.id_unit = parseInt(id_unit);
    if (id_role) updateData.id_role = parseInt(id_role);
    if (status) updateData.status = status;
    if (NIPP) updateData.nipp = parseInt(NIPP);
    if (phone) updateData.phone = phone;
    if (id_images !== undefined) updateData.id_images = id_images ? parseInt(id_images) : null;

    const oldImageId = userCheck.id_images;
    const newImageId = id_images !== undefined && id_images !== null && id_images !== '' ? parseInt(id_images) : null;

    const updatedUser = await prisma.user.update({
      where: { id_user: userId },
      data: updateData,
      select: {
        id_user: true,
        name: true,
        email: true,
        phone: true,
        id_unit: true,
        id_role: true,
        nipp: true,
        status: true,
        unit: {
          select: {
            name: true
          }
        },
        role: {
          select: {
            role_name: true
          }
        },
        id_images: true
      }
    });

    // Hapus image lama jika diganti atau dihapus
    if (oldImageId && oldImageId !== newImageId) {
      const oldImage = await prisma.image.findUnique({ where: { id_images: oldImageId } });
      if (oldImage) {
        const fs = require('fs');
        const path = require('path');
        const imagePath = path.join(__dirname, '../../../uploads/images', oldImage.path);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
        await prisma.image.delete({ where: { id_images: oldImageId } });
      }
    }

    // Transform data to match expected format
    const transformedUser = {
      id_user: updatedUser.id_user,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      id_unit: updatedUser.id_unit,
      id_role: updatedUser.id_role,
      NIPP: updatedUser.nipp,
      status: updatedUser.status,
      unit_name: updatedUser.unit?.name,
      role_name: updatedUser.role?.role_name,
      id_images: updatedUser.id_images
    };

    res.json(transformedUser);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Failed to update user" });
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

    if (permission.remove_data !== 2) {
      return res.status(403).json({ error: 'No remove permission' });
    }

    // Check if user exists
    const userCheck = await prisma.user.findUnique({
      where: { id_user: userId }
    });

    if (!userCheck) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Delete user
    await prisma.user.delete({
      where: { id_user: userId }
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ error: "Failed to delete user" });
  }
};

// PUT /api/users/:id/status
exports.updateUserStatus = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }

    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    if (permission.modify_data !== 2) {
      return res.status(403).json({ error: 'No modify permission' });
    }

    const { status } = req.body;
    if (!status || !['active', 'inactive'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Check if user exists
    const userCheck = await prisma.user.findUnique({
      where: { id_user: userId }
    });

    if (!userCheck) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user status
    const updatedUser = await prisma.user.update({
      where: { id_user: userId },
      data: { status },
      select: {
        id_user: true,
        name: true,
        email: true,
        status: true
      }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error("Error updating user status:", error);
    res.status(500).json({ error: "Failed to update user status" });
  }
}; 

// GET /api/users/available-roles
exports.getAvailableRoles = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has add or modify permission for users menu
    if (permission.add_data !== true && permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No add or modify permission for users' });
    }

    const roles = await prisma.role.findMany({
      select: { 
        id_role: true, 
        role_name: true 
      },
      orderBy: { 
        role_name: 'asc' 
      }
    });

    // Transform data to match expected format
    const transformedRoles = roles.map(role => ({
      id_role: role.id_role,
      name: role.role_name
    }));

    res.json(transformedRoles);
  } catch (error) {
    console.error("Error fetching available roles:", error);
    res.status(500).json({ error: "Failed to fetch available roles" });
  }
};

// GET /api/users/available-units
exports.getAvailableUnits = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has add or modify permission for users menu
    if (permission.add_data !== true && permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No add or modify permission for users' });
    }

    const units = await prisma.unit.findMany({
      select: { 
        id_unit: true, 
        name: true 
      },
      orderBy: { 
        name: 'asc' 
      }
    });

    // Transform data to match expected format
    const transformedUnits = units.map(unit => ({
      id_unit: unit.id_unit,
      name: unit.name
    }));

    res.json(transformedUnits);
  } catch (error) {
    console.error("Error fetching available units:", error);
    res.status(500).json({ error: "Failed to fetch available units" });
  }
}; 