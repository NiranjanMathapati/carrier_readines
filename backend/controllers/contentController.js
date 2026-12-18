// Job roles, categories and the question bank
const JobRole = require('../models/JobRole');
const Category = require('../models/Category');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewBooking = require('../models/InterviewBooking');
const StudentAnswer = require('../models/StudentAnswer');
const StudentProfile = require('../models/StudentProfile');
const CareerGoal = require('../models/CareerGoal');
const { ApiError, escapeRegex } = require('../utils/helpers');

const pick = (body, keys) => Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const ROLE_FIELDS = ['title', 'group', 'description', 'technicalSkills', 'softSkills', 'languages', 'tools',
  'preparationTopics', 'roadmap', 'projects', 'competencies', 'sampleQuestions'];
const must = (doc, what) => {
  if (!doc) throw new ApiError(404, `${what} not found`);
  return doc;
};
const update = { returnDocument: 'after', runValidators: true };

exports.listRoles = async (req, res) => res.json(await JobRole.find().sort({ title: 1 }));
exports.createRole = async (req, res) => res.status(201).json(await JobRole.create(pick(req.body, ROLE_FIELDS)));
exports.updateRole = async (req, res) =>
  res.json(must(await JobRole.findByIdAndUpdate(req.params.id, pick(req.body, ROLE_FIELDS), update), 'Job role'));
exports.deleteRole = async (req, res) => {
  const id = req.params.id;
  if (await InterviewBooking.exists({ jobRole: id })) throw new ApiError(409, 'This role has interview bookings, so it cannot be deleted');
  must(await JobRole.findByIdAndDelete(id), 'Job role');
  await Promise.all([
    StudentProfile.updateMany({ targetRole: id }, { targetRole: null }),
    CareerGoal.updateMany({ jobRole: id }, { jobRole: null }),
    InterviewQuestion.updateMany({ roles: id }, { $pull: { roles: id } }),
  ]);
  res.json({ message: 'Job role deleted' });
};

exports.listCategories = async (req, res) => {
  const filter = req.query.kind ? { kind: String(req.query.kind) } : {};
  res.json(await Category.find(filter).sort({ kind: 1, name: 1 }));
};
exports.createCategory = async (req, res) => res.status(201).json(await Category.create(pick(req.body, ['name', 'description', 'kind'])));
exports.updateCategory = async (req, res) =>
  res.json(must(await Category.findByIdAndUpdate(req.params.id, pick(req.body, ['name', 'description']), update), 'Category'));
exports.deleteCategory = async (req, res) => {
  const id = req.params.id;
  if ((await InterviewQuestion.exists({ category: id })) || (await InterviewBooking.exists({ category: id }))) {
    throw new ApiError(409, 'This category has questions or bookings, so it cannot be deleted');
  }
  must(await Category.findByIdAndDelete(id), 'Category');
  res.json({ message: 'Category deleted' });
};

// Filters: category, difficulty, search, view (recommended | saved | completed)
exports.listQuestions = async (req, res) => {
  const { category, difficulty, search, view } = req.query;
  const filter = {};
  if (category) filter.category = String(category);
  if (difficulty) filter.difficulty = String(difficulty);
  if (search) {
    const regex = { $regex: escapeRegex(String(search)), $options: 'i' };
    filter.$or = [{ text: regex }, { topic: regex }, { tags: regex }];
  }
  const student = req.user.role === 'student';
  const answers = student ? await StudentAnswer.find({ student: req.user._id }).lean() : [];
  if (student && view === 'recommended') {
    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile?.targetRole) return res.json([]);
    filter.roles = profile.targetRole;
  }
  if (student && (view === 'saved' || view === 'completed')) {
    const key = view === 'saved' ? 'bookmarked' : 'completed';
    filter._id = { $in: answers.filter((a) => a[key]).map((a) => a.question) };
  }
  const questions = await InterviewQuestion.find(filter).populate('category', 'name').populate('roles', 'title').sort({ createdAt: 1, _id: 1 }).lean();
  if (student) {
    const map = new Map(answers.map((a) => [String(a.question), a]));
    questions.forEach((q) => {
      const a = map.get(String(q._id));
      q.myAnswer = a?.answer || '';
      q.completed = a?.completed || false;
      q.bookmarked = a?.bookmarked || false;
    });
  }
  res.json(questions);
};
const Q_FIELDS = ['category', 'text', 'difficulty', 'topic', 'answer', 'hint', 'roles', 'tags'];
exports.createQuestion = async (req, res) => {
  must(await Category.findOne({ _id: req.body.category, kind: 'question' }), 'Question category');
  res.status(201).json(await InterviewQuestion.create(pick(req.body, Q_FIELDS)));
};
exports.updateQuestion = async (req, res) =>
  res.json(must(await InterviewQuestion.findByIdAndUpdate(req.params.id, pick(req.body, Q_FIELDS), update), 'Question'));
exports.deleteQuestion = async (req, res) => {
  must(await InterviewQuestion.findByIdAndDelete(req.params.id), 'Question');
  await StudentAnswer.deleteMany({ question: req.params.id });
  res.json({ message: 'Question deleted' });
};

exports.saveAnswer = async (req, res) => {
  must(await InterviewQuestion.findById(req.params.id), 'Question');
  const saved = await StudentAnswer.findOneAndUpdate(
    { student: req.user._id, question: req.params.id },
    pick(req.body, ['answer', 'completed', 'bookmarked']),
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
  );
  res.json(saved);
};
