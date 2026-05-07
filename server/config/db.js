const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Local MongoDB — no username/password needed for default Compass install
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host} | DB: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.error('Make sure MongoDB is running locally. Start it with: mongod');
    process.exit(1);
  }
};

module.exports = connectDB;
