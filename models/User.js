const prisma = require('../src/config/prisma');
const bcrypt = require('bcryptjs');

class User {
  static async findByEmail(email) {
    const user = await prisma.user.findUnique({
      where: { email }
    });
    return user;
  }

  static async findByNIPP(NIPP) {
    const user = await prisma.user.findUnique({
      where: { nipp: parseInt(NIPP) }
    });
    return user;
  }

  static async create(email, password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword
      }
    });
    return user;
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User; 