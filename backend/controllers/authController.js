const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const { ApiError } = require('../utils/helpers');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const signToken = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

exports.register = async (req, res) => {
  const { name, email, password, usn, branch, semester, phone } = req.body;
  if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists');
  if (await StudentProfile.exists({ usn: usn.toUpperCase() })) throw new ApiError(409, 'This USN is already registered');

  // Role is fixed here so nobody can register themselves as admin
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: 'student' });
  try {
    await StudentProfile.create({ user: user._id, usn, branch, semester, phone });
  } catch (err) {
    await user.deleteOne();
    throw err;
  }
  res.status(201).json({ message: 'Registration successful. Please log in.' });
};

exports.login = async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) throw new ApiError(401, 'Incorrect email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated. Contact the admin.');
  res.json({ token: signToken(user), user: publicUser(user) });
};

exports.me = (req, res) => res.json({ user: publicUser(req.user) });

exports.changePassword = async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(req.body.currentPassword, user.password))) throw new ApiError(400, 'Current password is incorrect');
  user.password = await bcrypt.hash(req.body.newPassword, 10);
  await user.save();
  res.json({ message: 'Password changed' });
};
