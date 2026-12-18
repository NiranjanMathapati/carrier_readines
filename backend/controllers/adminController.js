const bcrypt = require('bcrypt');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const JobRole = require('../models/JobRole');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewBooking = require('../models/InterviewBooking');
const InterviewEvaluation = require('../models/InterviewEvaluation');
const StudentAnswer = require('../models/StudentAnswer');
const CareerGoal = require('../models/CareerGoal');
const ProgressRecord = require('../models/ProgressRecord');
const Resume = require('../models/Resume');
const Availability = require('../models/Availability');
const { removeFile } = require('./resumeController');
const { ApiError, average } = require('../utils/helpers');
const { STATUSES } = require('../config/constants');

exports.stats = async (req, res) => {
  const [students, officers, roles, questions, answers, bookings, evaluations] = await Promise.all([
    User.countDocuments({ role: 'student' }), User.countDocuments({ role: 'officer' }),
    JobRole.countDocuments(), InterviewQuestion.countDocuments(), StudentAnswer.countDocuments({ completed: true }),
    InterviewBooking.find().populate('category', 'name').populate('student', 'name').sort({ updatedAt: -1 }),
    InterviewEvaluation.find().select('percentage'),
  ]);
  const byCategory = {};
  bookings.forEach((b) => (byCategory[b.category?.name] = (byCategory[b.category?.name] || 0) + 1));
  const newUsers = await User.find().sort({ createdAt: -1 }).limit(8);
  const activity = [
    ...newUsers.map((u) => ({ at: u.createdAt, text: `${u.name} joined as ${u.role}` })),
    ...bookings.slice(0, 8).map((b) => ({ at: b.updatedAt, text: `${b.student?.name}: ${b.category?.name} interview ${b.status.toLowerCase()}` })),
  ].sort((a, b) => b.at - a.at).slice(0, 10);
  res.json({
    students, officers, roles, questions, answers,
    interviews: bookings.length,
    averageScore: average(evaluations.map((e) => e.percentage)),
    byStatus: STATUSES.map((name) => ({ name, value: bookings.filter((b) => b.status === name).length })),
    byCategory: Object.entries(byCategory).map(([name, value]) => ({ name, value })),
    activity,
  });
};

exports.users = async (req, res) => {
  const users = await User.find().sort({ role: 1, name: 1 }).lean();
  const profiles = await StudentProfile.find().populate('targetRole', 'title').lean();
  const map = new Map(profiles.map((p) => [String(p.user), p]));
  res.json(users.map((u) => ({ ...u, profile: map.get(String(u._id)) || null })));
};

// Admin creates interviewer or admin accounts (students register themselves)
exports.createUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  await User.create({ name, email, role, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ message: 'Account created' });
};

exports.updateUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  const { name, email, isActive } = req.body;
  if (String(user._id) === String(req.user._id) && isActive === false) throw new ApiError(400, 'You cannot deactivate your own account');
  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email;
  if (isActive !== undefined) user.isActive = isActive;
  await user.save();
  res.json({ message: 'User updated' });
};

exports.deleteUser = async (req, res) => {
  const id = req.params.id;
  if (id === String(req.user._id)) throw new ApiError(400, 'You cannot delete your own account');
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'officer' && (await InterviewBooking.exists({ officer: id }))) {
    throw new ApiError(409, 'This officer has interview records. Deactivate the account instead.');
  }
  await Promise.all([
    StudentProfile, StudentAnswer, CareerGoal, ProgressRecord,
  ].map((M) => M.deleteMany(M === StudentProfile ? { user: id } : { student: id })));
  await InterviewBooking.deleteMany({ student: id });
  await InterviewEvaluation.deleteMany({ student: id });
  const resume = await Resume.findOneAndDelete({ student: id });
  if (resume) await removeFile(resume.storedName);
  await Availability.deleteOne({ officer: id });
  await user.deleteOne();
  res.json({ message: 'User deleted' });
};
