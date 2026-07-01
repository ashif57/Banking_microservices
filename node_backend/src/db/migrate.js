/**
 * Simple migration runner — creates tables if they don't exist.
 * For production use a proper migration tool (e.g. sequelize-cli / umzug).
 */
require('dotenv').config();
const sequelize = require('./sequelize');
// Import models so associations are registered
require('../models/User');
require('../models/Account');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');
    // sync({ alter: true }) is safe for dev; use migrations for prod
    await sequelize.sync({ alter: process.env.NODE_ENV !== 'production' });
    console.log('All tables synced successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
})();
