const mongoose = require('mongoose');

module.exports = async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  // Build unique indexes before serving requests (they stop duplicate bookings)
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  console.log('MongoDB connected');
};
