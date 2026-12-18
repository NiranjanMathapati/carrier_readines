const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError } = require('../utils/helpers');

// Checks the JWT and loads the logged-in user
async function protect(req, res, next) {
  const token = req.headers.authorization?.startsWith('Bearer ') && req.headers.authorization.slice(7);
  if (!token) throw new ApiError(401, 'Please log in to continue');
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again');
  }
  const user = await User.findById(payload.id);
  if (!user || !user.isActive) throw new ApiError(401, 'This account is not available');
  req.user = user;
  next();
}

// Role-based authorization, e.g. allow('admin')
const allow = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new ApiError(403, 'You do not have permission to do this');
  next();
};

module.exports = { protect, allow };
