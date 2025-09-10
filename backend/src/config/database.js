const { Sequelize } = require('sequelize');
const winston = require('winston');

// Environment variables
const {
  DB_HOST,
  DB_PORT,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_SSL,
  NODE_ENV
} = process.env;

// Database connection configuration
const config = {
  host: DB_HOST || 'localhost',
  port: parseInt(DB_PORT) || 5432,
  database: DB_NAME || 'health_surveillance_ne',
  username: DB_USER || 'postgres',
  password: DB_PASSWORD,
  dialect: 'postgres',
  logging: NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 20,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  dialectOptions: {
    ssl: DB_SSL === 'true' ? {
      require: true,
      rejectUnauthorized: false
    } : false
  }
};

// Create Sequelize instance
const sequelize = new Sequelize(config.database, config.username, config.password, config);

// Test database connection (optional for demo)
const testConnection = async () => {
  try {
    if (!DB_PASSWORD) {
      console.log('Database connection skipped (no DB_PASSWORD set)');
      return false; // Skip DB connection for demo
    }
    await sequelize.authenticate();
    console.log('Database connection established successfully');
    return true;
  } catch (error) {
    console.log('Database connection failed (continuing without DB):', error.message);
    return false;
  }
};

module.exports = {
  sequelize,
  testConnection,
  config
};
