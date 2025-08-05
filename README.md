# MMS-LRT Backend API

Meeting Management System - LRT Backend API built with Node.js, Express, Prisma, and PostgreSQL.

## 🚀 Features

- **Authentication & Authorization** - JWT-based authentication with role-based permissions
- **Meeting Management** - CRUD operations for meetings with conflict detection
- **Room Management** - Manage meeting rooms with availability tracking
- **User Management** - User CRUD with role and permission management
- **Dashboard Analytics** - Real-time statistics and meeting overview
- **Image Upload** - Profile pictures and room images
- **Auto-reject System** - Automatically reject expired meetings
- **Permission System** - Granular permissions for different user roles

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn**

## 🛠️ Installation & Setup

### 📋 Step 1: Prerequisites Check

Sebelum memulai, pastikan sistem Anda memenuhi persyaratan berikut:

```bash
# Check Node.js version (minimal v16)
node --version

# Check npm version (minimal v6)
npm --version

# Check PostgreSQL version (minimal v12)
psql --version
```

**Jika belum terinstall:**

#### Node.js Installation
- **Windows**: Download dari [nodejs.org](https://nodejs.org/)
- **Ubuntu/Debian**: 
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```
- **macOS**: 
  ```bash
  brew install node
  ```

#### PostgreSQL Installation
- **Ubuntu/Debian**: 
  ```bash
  sudo apt update
  sudo apt install postgresql postgresql-contrib
  sudo systemctl start postgresql
  sudo systemctl enable postgresql
  ```
- **macOS**: 
  ```bash
  brew install postgresql
  brew services start postgresql
  ```
- **Windows**: Download dari [postgresql.org](https://www.postgresql.org/download/windows/)

### 🗄️ Step 2: Database Setup

#### 2.1 Start PostgreSQL Service
```bash
# Ubuntu/Debian
sudo systemctl start postgresql
sudo systemctl enable postgresql

# macOS
brew services start postgresql

# Check status
sudo systemctl status postgresql
```

#### 2.2 Create Database & User
```bash
# Connect sebagai postgres user
sudo -u postgres psql

# Create database
CREATE DATABASE meeting_db;

# Create user dengan password
CREATE USER meeting_user WITH PASSWORD 'meeting123';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE meeting_db TO meeting_user;
ALTER USER meeting_user CREATEDB;

# Set password untuk user postgres (jika belum)
ALTER USER postgres PASSWORD 'your_postgres_password';

# Exit
\q
```

#### 2.3 Test Database Connection
```bash
# Test koneksi dengan user meeting_user
psql -U meeting_user -d meeting_db -h localhost

# Atau test dengan postgres user
psql -U postgres -d meeting_db -h localhost
```

### 🔧 Step 3: Application Setup

#### 3.1 Navigate to Backend Directory
```bash
cd meeting-be
```

#### 3.2 Install Dependencies
```bash
# Install semua dependencies
npm install

# Atau jika ada package-lock.json
npm ci
```

#### 3.3 Environment Configuration

**Method 1: Automated Setup (Recommended)**
```bash
# Run setup script yang akan membuat .env otomatis
npm run setup
```

**Method 2: Manual Setup**
```bash
# Buat file .env
touch .env

# Edit file .env dengan konfigurasi berikut
nano .env
```

**Isi file `.env` dengan konfigurasi berikut:**
```env
# Database Configuration
DATABASE_URL="postgresql://meeting_user:meeting123@localhost:5432/meeting_db"

# JWT Configuration
JWT_SECRET="mms-lrt-super-secret-jwt-key-2024"

# Server Configuration
PORT=3001
BASE_URL="http://localhost:3001"

# Environment
NODE_ENV=development

# Optional: Logging
LOG_LEVEL=debug
```

**Generate JWT Secret (Optional):**
```bash
# Generate secure JWT secret
openssl rand -base64 32

# Atau menggunakan Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 🗄️ Step 4: Database Migration & Seeding

#### 4.1 Generate Prisma Client
```bash
# Generate Prisma client
npx prisma generate
```

#### 4.2 Run Database Migrations
```bash
# Run database migrations
npx prisma migrate dev --name init
```

#### 4.3 Seed Database
```bash
# Seed database dengan data awal
npm run seed
```

#### 4.4 Verify Database Setup
```bash
# Check database schema
npx prisma db pull

# Open Prisma Studio (optional)
npx prisma studio
```

### 🚀 Step 5: Start the Application

#### 5.1 Development Mode
```bash
# Start development server (with auto-reload)
npm run dev
```

#### 5.2 Production Mode
```bash
# Start production server
npm start
```

The API will be available at `http://localhost:3001`

### 🧪 Step 6: Testing Setup

#### 6.1 Test Server Health
```bash
# Test server health
curl http://localhost:3001/test

# Expected response: {"message": "Server is running"}
```

#### 6.2 Test Login Endpoint
```bash
# Test login dengan default credentials
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"NIPP": "123321", "password": "admin123"}'

# Expected response: {"token": "jwt_token_here"}
```

#### 6.3 Test Database Connection
```bash
# Test database connection
npx prisma db pull

# Check if tables exist
npx prisma studio
```

### 🎯 Quick Setup Options

#### Option 1: Complete Automated Setup
```bash
# Automated setup dengan script (recommended)
npm run setup
```

#### Option 2: Quick Setup
```bash
# Quick setup tanpa interaksi
npm run setup:quick
```

#### Option 3: Step by Step
```bash
# Install dependencies
npm install

# Setup database
npx prisma generate
npx prisma migrate dev --name init

# Seed database
npm run seed

# Start server
npm run dev
```

### ✅ Setup Verification Checklist

- [ ] Node.js v16+ installed
- [ ] npm v6+ installed
- [ ] PostgreSQL v12+ installed
- [ ] PostgreSQL service running
- [ ] Database `meeting_db` created
- [ ] User `meeting_user` created with privileges
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with correct configuration
- [ ] Prisma client generated (`npx prisma generate`)
- [ ] Database migrations run (`npx prisma migrate dev`)
- [ ] Database seeded (`npm run seed`)
- [ ] Server starts successfully (`npm run dev`)
- [ ] Health check passes (`curl http://localhost:3001/test`)
- [ ] Login endpoint works (test with default credentials)

## 🗄️ Database Schema

### Core Tables

- **users** - User accounts with roles and permissions
- **meetings** - Meeting bookings and schedules
- **rooms** - Meeting room information
- **locations** - Building and floor locations
- **facilities** - Room facilities and amenities
- **roles** - User roles (Super Admin, Admin, PIC, etc.)
- **permissions** - Role-based permissions for menus
- **menus** - Application menu items
- **units** - Department/unit information

### Key Relationships

- Users belong to Units and have Roles
- Roles have Permissions for different Menus
- Meetings are created by Users and assigned to Rooms
- Rooms belong to Locations and have Facilities

## 🔐 Authentication & Authorization

### Login Endpoint

```http
POST /api/auth/login
Content-Type: application/json

{
  "NIPP": "123321",
  "password": "admin123"
}
```

### JWT Token

Include the JWT token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

### Permission System

The system uses a granular permission system:

- **add_data** - Can create new records
- **view_data** - Can view records (1=No Access, 2=Everyone, 3=Only Self)
- **modify_data** - Can edit records (1=No Access, 2=Everyone, 3=Only Self)
- **remove_data** - Can delete records (1=No Access, 2=Everyone, 3=Only Self)

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PATCH /api/auth/profile` - Update profile
- `GET /api/auth/accessible-menus` - Get user's accessible menus

### Meetings
- `GET /api/meetings` - Get all meetings
- `POST /api/meetings` - Create new meeting
- `GET /api/meetings/:id` - Get meeting by ID
- `PUT /api/meetings/:id` - Update meeting
- `DELETE /api/meetings/:id` - Delete meeting
- `PUT /api/meetings/:id/cancel` - Cancel meeting
- `GET /api/meetings/check-conflict` - Check room availability
- `GET /api/meetings/available-rooms` - Get available rooms

### Rooms
- `GET /api/rooms` - Get all rooms
- `POST /api/rooms` - Create new room
- `GET /api/rooms/:id` - Get room by ID
- `PUT /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Dashboard
- `GET /api/dashboard/summary` - Get dashboard statistics
- `GET /api/dashboard/upcoming-meetings` - Get upcoming meetings
- `GET /api/dashboard/today-meetings` - Get today's meetings
- `GET /api/dashboard/meeting-dates` - Get dates with meetings

### Meeting Rooms
- `GET /api/meeting-rooms` - Get available meeting rooms
- `GET /api/meeting-rooms/:id` - Get room details
- `POST /api/meeting-rooms/book` - Book a meeting room

### Master Data
- `GET /api/facilities` - Get all facilities
- `GET /api/locations` - Get all locations
- `GET /api/roles` - Get all roles
- `GET /api/units` - Get all units

### Landing Page
- `GET /api/landing/meetings` - Get public meeting schedule
- `GET /api/landing/locations` - Get public locations

## 👥 User Management

### Default Users

The system comes with these default users:

1. **Super Admin**
   - NIPP: 123321
   - Password: admin123
   - Role: Super Admin
   - Full access to all features

2. **Admin User**
   - NIPP: 1001
   - Password: lean123
   - Role: Admin
   - Limited administrative access

3. **PIC User**
   - NIPP: 1003
   - Password: pic123
   - Role: PIC
   - Meeting management access

4. **Receptionist**
   - NIPP: 1004
   - Password: resepsionis123
   - Role: Resepsionis
   - Basic meeting viewing access

### Creating New Users

Use the provided script to create users with complete data setup:

```bash
# Create a single user
node scripts/createUserWithData.js

# Create multiple users with different roles
node scripts/createUserWithData.js --multiple

# Create test data (rooms, facilities, locations)
node scripts/createUserWithData.js --test-data

# Create everything (users + test data)
node scripts/createUserWithData.js --all
```

### User Configuration

Edit the `NEW_USER_CONFIG` object in `scripts/createUserWithData.js`:

```javascript
const NEW_USER_CONFIG = {
  name: 'New User',
  nipp: 123456,
  email: 'user@company.com',
  password: 'password123',
  phone: '081234567890',
  status: 'active',
  unitName: 'IT',
  roleName: 'Super Admin',
  permissions: {
    add_data: true,
    view_data: 2,
    modify_data: 2,
    remove_data: 2
  }
};
```

## 🔧 Scripts

### Available npm Scripts

```bash
# Development
npm run dev          # Start development server with nodemon
npm start           # Start production server

# Database
npm run seed        # Seed database with initial data
npx prisma migrate dev    # Run migrations
npx prisma generate      # Generate Prisma client
npx prisma studio        # Open Prisma Studio

# User Management
node scripts/createUserWithData.js     # Create user with data
node scripts/createDefaultUser.js      # Create default user
node scripts/autoRejectExpiredMeetings.js  # Auto-reject expired meetings
```

### Auto-reject System

The system automatically rejects expired meetings. Run this script periodically:

```bash
node scripts/autoRejectExpiredMeetings.js
```

## 🏗️ Project Structure

```
meeting-be/
├── src/
│   ├── api/
│   │   ├── controllers/     # API controllers
│   │   └── routes/         # API routes
│   ├── config/
│   │   └── prisma.js       # Prisma configuration
│   ├── middleware/         # Express middleware
│   └── routes/            # Additional routes
├── prisma/
│   ├── schema.prisma      # Database schema
│   ├── seed.js           # Database seeder
│   └── migrations/       # Database migrations
├── scripts/              # Utility scripts
├── uploads/              # File uploads
└── index.js             # Main server file
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt for password security
- **Role-based Access Control** - Granular permissions
- **Input Validation** - Request validation and sanitization
- **CORS Configuration** - Cross-origin resource sharing
- **Error Handling** - Comprehensive error management

## 🐛 Troubleshooting

### Common Issues & Solutions

#### 1. PostgreSQL Connection Error
**Error**: `connection to server at "localhost" (127.0.0.1), port 5432 failed`

**Solutions**:
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Start PostgreSQL
sudo systemctl start postgresql

# Check if port 5432 is listening
sudo netstat -tlnp | grep 5432

# Check PostgreSQL logs
sudo tail -f /var/log/postgresql/postgresql-*.log
```

#### 2. Permission Denied Error
**Error**: `permission denied for database "meeting_db"`

**Solutions**:
```bash
# Connect sebagai postgres
sudo -u postgres psql

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE meeting_db TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;

# Exit
\q
```

#### 3. Port Already in Use
**Error**: `EADDRINUSE: address already in use :::3001`

**Solutions**:
```bash
# Find process using port 3001
lsof -i :3001

# Kill process
kill -9 <PID>

# Atau change port di .env
PORT=3002
```

#### 4. Prisma Migration Issues
**Error**: `Migration failed`

**Solutions**:
```bash
# Reset database
npx prisma migrate reset

# Regenerate client
npx prisma generate

# Check schema
npx prisma db pull
```

#### 5. Node Modules Issues
**Error**: `Cannot find module`

**Solutions**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Environment Validation

```bash
# Check all services
echo "=== Node.js ==="
node --version
npm --version

echo "=== PostgreSQL ==="
psql --version
sudo systemctl status postgresql

echo "=== Database Connection ==="
npx prisma db pull

echo "=== Server Health ==="
curl http://localhost:3001/test
```

### Logs

Check these locations for logs:
- **Console output** - Application logs
- **auto-reject.log** - Auto-rejection activities
- **PostgreSQL logs** - Database activities

## 📝 Environment Variables

|  Variable | Description | Default | Required |
|-----------|-------------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | - | ✅ Yes |
| `JWT_SECRET` | JWT signing secret | Generated | ✅ Yes |
| `PORT` | Server port | `3001` | ❌ No |
| `BASE_URL` | Base URL for image serving | `http://localhost:3001` | ❌ No |
| `NODE_ENV` | Environment mode | `development` | ❌ No |
| `LOG_LEVEL` | Log level (debug, info, warn, error) | `debug` | ❌ No |

### Environment File Template

Buat file `.env` dengan template berikut:

```env
# Database Configuration
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/meeting_db"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Server Configuration
PORT=3001
BASE_URL="http://localhost:3001"

# Environment
NODE_ENV=development

# Optional: Logging
LOG_LEVEL=debug
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Check the troubleshooting section
- Review the API documentation
- Check the database schema
- Contact the development team 