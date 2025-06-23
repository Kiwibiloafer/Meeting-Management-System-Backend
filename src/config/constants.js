module.exports = {
  DB_CONFIG: {
    user: 'myuser',
    host: 'localhost',
    database: 'meetingdb',
    password: 'mypassword',
    port: 5432,
  },
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key',
  PORT: process.env.PORT || 3001
}; 