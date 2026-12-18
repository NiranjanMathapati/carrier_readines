const fs = require('fs');
const path = require('path');

function validateStartup(env = process.env) {
  const missing = ['JWT_SECRET', 'MONGO_URI'].filter((key) => !env[key]?.trim());
  if (missing.length) throw new Error('Missing required environment variables: ' + missing.join(', '));
  if (!/^mongodb(\+srv)?:\/\//.test(env.MONGO_URI)) {
    throw new Error('MONGO_URI must be a MongoDB connection string.');
  }
  if (env.NODE_ENV === 'production' && (env.JWT_SECRET.length < 32 || env.JWT_SECRET.startsWith('replace_'))) {
    throw new Error('JWT_SECRET must be a strong, unique secret of at least 32 characters.');
  }
  if (env.NODE_ENV === 'production' && env.SERVE_FRONTEND !== 'false' &&
      !fs.existsSync(path.join(__dirname, '..', '..', 'frontend', 'dist', 'index.html'))) {
    throw new Error('Frontend build missing. Run npm run build before npm start.');
  }
}

module.exports = { validateStartup };
