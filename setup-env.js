// Creates backend/.env (with a random JWT secret) and frontend/.env if they are missing
const fs = require('fs');
const crypto = require('crypto');

if (!fs.existsSync('backend/.env')) {
  const text = fs.readFileSync('backend/.env.example', 'utf8')
    .replace('replace_with_a_long_random_string', crypto.randomBytes(32).toString('hex'));
  fs.writeFileSync('backend/.env', text);
  console.log('Created backend/.env');
}
if (!fs.existsSync('frontend/.env')) {
  fs.copyFileSync('frontend/.env.example', 'frontend/.env');
  console.log('Created frontend/.env');
}
