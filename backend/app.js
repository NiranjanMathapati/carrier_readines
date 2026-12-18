const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const routes = require('./routes');
const errorHandler = require('./middleware/error');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) return cb(null, true);
    cb(null, false);
  },
}));

app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'SAMEORIGIN');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  req.body ||= {};
  next();
});
app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ ok: connected, db: connected ? 'connected' : 'disconnected' });
});
app.use('/api', routes);
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

const distDir = path.join(__dirname, '..', 'frontend', 'dist');
const indexHtml = path.join(distDir, 'index.html');
if (process.env.SERVE_FRONTEND !== 'false' && fs.existsSync(indexHtml)) {
  app.use(express.static(distDir, { maxAge: '1d', index: false }));
  app.get('/{*splat}', (req, res) => res.sendFile(indexHtml));
} else {
  app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
}

app.use(errorHandler);

module.exports = app;
