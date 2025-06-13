module.exports = {
  port: process.env.PORT || 3001,
  database: {
    user: 'postgres',
    host: 'localhost',
    database: 'bookmeet',
    password: 'postgres',
    port: 5432,
  },
  jwt: {
    secret: 'your-secret-key'
  }
}; 