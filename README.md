# 📅 MMS-LRT Backend API

> A robust Meeting Management System backend built with Node.js, Express, Prisma, and PostgreSQL.

## ✨ Features

- 🔐 **Authentication** - Secure JWT-based authentication with role-based access
- 📅 **Meeting Management** - Schedule, update, and track meetings with room booking
- 🏢 **Room Management** - Manage room availability, facilities, and bookings
- 👥 **User Management** - Role-based user administration and permissions
- 📊 **Dashboard** - Real-time statistics and meeting insights
- ⚡ **Automation** - Auto-reject expired meetings
- 🔒 **Permissions** - Fine-grained access control system

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ & npm
- PostgreSQL v12+
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/meeting-management-system.git
   cd meeting-management-system/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Update .env with your configuration
   ```

4. **Setup database**
   ```bash
   # Run the setup script
   ./scripts/setup-backend.sh
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file with these settings:

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/meeting_db"

# JWT
JWT_SECRET="your-secure-jwt-secret"
JWT_EXPIRES_IN=7d

# File Uploads
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5MB
```

## 🔧 Development

### Available Scripts

```bash
# Development server with hot-reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Format code
npm run format

# Lint code
npm run lint

# Run Prisma Studio (database GUI)
npx prisma studio
```

## 📚 API Documentation

### Authentication

```http
POST /api/auth/login
Content-Type: application/json

{
  "NIPP": "123321",
  "password": "admin123"
}
```

### Example Requests

**Create Meeting**
```http
POST /api/meetings
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Team Sync",
  "startTime": "2025-08-20T09:00:00.000Z",
  "endTime": "2025-08-20T10:00:00.000Z",
  "roomId": 1,
  "participants": [2, 3]
}
```

**Get Available Rooms**
```http
GET /api/rooms/available?start=2025-08-20T09:00:00.000Z&end=2025-08-20T10:00:00.000Z
Authorization: Bearer <token>
```

## 👥 Default Users

| NIPP   | Password  | Role       |
|--------|-----------|------------|
| 123321 | admin123  | Super Admin|
| 1001   | user123   | User       |
| 1002   | manager123| Manager    |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Review the API documentation
- Check the database schema
- Contact the development team 