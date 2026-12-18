const test = require('node:test');
const assert = require('node:assert/strict');
const { validateStartup } = require('../config/startup');
const app = require('../app');

test('startup rejects missing or invalid configuration', () => {
  assert.throws(() => validateStartup({}), /JWT_SECRET, MONGO_URI/);
  assert.throws(() => validateStartup({ JWT_SECRET: 'x', MONGO_URI: 'invalid' }), /MongoDB/);
  assert.throws(() => validateStartup({ NODE_ENV: 'production', JWT_SECRET: 'short', MONGO_URI: 'mongodb://localhost/db', SERVE_FRONTEND: 'false' }), /JWT_SECRET/);
});

test('valid production API configuration is accepted', () => {
  assert.doesNotThrow(() => validateStartup({
    NODE_ENV: 'production', JWT_SECRET: 'a'.repeat(32),
    MONGO_URI: 'mongodb://localhost/db', SERVE_FRONTEND: 'false',
  }));
});

test('health reports unavailable database and unknown API requires authentication', async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  try {
    const base = 'http://127.0.0.1:' + server.address().port;
    const health = await fetch(base + '/api/health');
    assert.equal(health.status, 503);
    assert.equal((await health.json()).db, 'disconnected');
    const missing = await fetch(base + '/api/not-a-route');
    assert.equal(missing.status, 401);
    assert.ok((await missing.json()).message);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
