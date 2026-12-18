require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const bootstrap = require('./utils/bootstrap');

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error('Missing JWT_SECRET or MONGO_URI. Copy .env.example to .env first.');
  process.exit(1);
}

connectDB()
  .then(bootstrap)
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Could not start the server:', err.message);
    process.exit(1);
  });
