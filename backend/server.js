require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const Role = require('./models/Role');
const roleKeywords = require('./config/roleKeywords');

// Connect to Database
connectDB().then(() => {
  // Seed database with roles if empty
  seedRoles();
});

// Seeding function for Roles
const seedRoles = async () => {
  try {
    const count = await Role.countDocuments();
    if (count === 0) {
      console.log('Role collection is empty. Seeding pre-defined placement target roles...');
      await Role.insertMany(roleKeywords);
      console.log(`Successfully seeded ${roleKeywords.length} roles into the database.`);
    } else {
      console.log(`Roles database verified: ${count} roles available.`);
    }
  } catch (error) {
    console.error('Failed to seed database roles:', error.message);
  }
};

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
