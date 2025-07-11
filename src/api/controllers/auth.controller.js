const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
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
        department: {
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
    const { name, email, password, NIPP, phone, id_department, id_role } = req.body;
    
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });
    
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        nipp: parseInt(NIPP),
        phone,
        id_department: parseInt(id_department),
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