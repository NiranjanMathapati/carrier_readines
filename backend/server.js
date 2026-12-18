require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const bootstrap = require('./utils/bootstrap');
const { validateStartup } = require('./config/startup');

const PORT = process.env.PORT || 5000;

async function start() {
  validateStartup();
  await connectDB();
  await bootstrap();
  app.listen(PORT, '0.0.0.0', () => console.log('Server listening on port ' + PORT));
}

start().catch((err) => {
  // MongoDB errors may contain connection details. Avoid printing credentials.
  const message = err.message.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, '[redacted MongoDB URI]');
  console.error('Could not start the server:', message);
  process.exit(1);
});
