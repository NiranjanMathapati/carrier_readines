const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CareerGoal = require('../models/CareerGoal');
const JobRole = require('../models/JobRole');
const InterviewBooking = require('../models/InterviewBooking');
const InterviewEvaluation = require('../models/InterviewEvaluation');
const { buildAnalytics } = require('../utils/readiness');
const { ApiError } = require('../utils/helpers');

exports.getProfile = async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id }).populate('targetRole');
  res.json({ name: req.user.name, email: req.user.email, profile });
};

exports.updateProfile = async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  // Only these fields may be changed by the student
  ['usn', 'branch', 'semester', 'phone', 'college', 'bio', 'linkedin', 'github', 'skills'].forEach((f) => {
    if (req.body[f] !== undefined) profile[f] = req.body[f];
  });
  await profile.save();
  if (req.body.name) await User.updateOne({ _id: req.user._id }, { name: req.body.name.trim() });
  res.json({ message: 'Profile updated' });
};

exports.analytics = async (req, res) => res.json(await buildAnalytics(req.user));

// Selecting a role saves it to the profile and creates a goal for it if there is none
exports.selectRole = async (req, res) => {
  const role = await JobRole.findById(req.body.jobRole);
  if (!role) throw new ApiError(404, 'Job role not found');
  await StudentProfile.updateOne({ user: req.user._id }, { targetRole: role._id });
  if (!(await CareerGoal.exists({ student: req.user._id, jobRole: role._id }))) {
    await CareerGoal.create({
      student: req.user._id,
      jobRole: role._id,
      title: `Become job ready as a ${role.title}`,
      priority: 'High',
      skills: role.technicalSkills.map((name) => ({ name })),
      milestones: role.preparationTopics.map((t) => ({ text: `Prepare: ${t}` })),
    });
  }
  res.json({ message: `${role.title} is now your target role` });
};

const goalFields = ['title', 'description', 'jobRole', 'targetDate', 'priority', 'skills', 'milestones', 'progress', 'completed'];
function applyGoal(goal, body) {
  goalFields.forEach((f) => {
    if (body[f] !== undefined) goal[f] = body[f] === '' && (f === 'jobRole' || f === 'targetDate') ? null : body[f];
  });
  goal.recalculate();
  return goal.save();
}
// Always filtered by the logged-in student, so nobody can touch another student's goal
async function ownGoal(req) {
  const goal = await CareerGoal.findOne({ _id: req.params.id, student: req.user._id });
  if (!goal) throw new ApiError(404, 'Goal not found');
  return goal;
}

exports.listGoals = async (req, res) =>
  res.json(await CareerGoal.find({ student: req.user._id }).populate('jobRole', 'title').sort({ completed: 1, targetDate: 1, createdAt: -1 }));
exports.createGoal = async (req, res) => res.status(201).json(await applyGoal(new CareerGoal({ student: req.user._id }), req.body));
exports.updateGoal = async (req, res) => {
  const goal = await ownGoal(req);
  if (req.body.completed === false && goal.completed) goal.progress = 0;
  res.json(await applyGoal(goal, req.body));
};
exports.deleteGoal = async (req, res) => {
  await (await ownGoal(req)).deleteOne();
  res.json({ message: 'Goal deleted' });
};

// Officer (assigned students only) or admin views a student's profile
exports.viewStudent = async (req, res) => {
  const id = req.params.id;
  if (req.user.role === 'officer' && !(await InterviewBooking.exists({ student: id, officer: req.user._id }))) {
    throw new ApiError(403, 'This student is not assigned to you');
  }
  const user = await User.findOne({ _id: id, role: 'student' });
  if (!user) throw new ApiError(404, 'Student not found');
  const [profile, evaluations] = await Promise.all([
    StudentProfile.findOne({ user: id }).populate('targetRole', 'title'),
    InterviewEvaluation.find({ student: id }).populate({ path: 'booking', populate: { path: 'category', select: 'name' } }).sort({ createdAt: -1 }),
  ]);
  res.json({ name: user.name, email: user.email, profile, evaluations });
};
