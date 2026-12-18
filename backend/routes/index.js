const router = require('express').Router();
const { body, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, allow } = require('../middleware/auth');
const createRateLimiter = require('../middleware/rateLimit');
const auth = require('../controllers/authController');
const student = require('../controllers/studentController');
const content = require('../controllers/contentController');
const booking = require('../controllers/bookingController');
const admin = require('../controllers/adminController');
const resume = require('../controllers/resumeController');
const { upload } = require('../middleware/upload');
const { DIFFICULTIES } = require('../config/constants');

const text = (field, label) => body(field).isString().withMessage(`${label} is required`).bail().trim().notEmpty().withMessage(`${label} is required`);
const email = body('email').isString().bail().trim().toLowerCase().isEmail().withMessage('Enter a valid email address');
const password = (field) => body(field).isString().isLength({ min: 8 }).withMessage('Password must have at least 8 characters')
  .matches(/[A-Za-z]/).withMessage('Password needs a letter').matches(/\d/).withMessage('Password needs a number');
const profileRules = (optional) => {
  const f = (chain) => (optional ? chain.optional() : chain);
  return [
    f(body('usn')).isString().trim().matches(/^[A-Za-z0-9]{5,20}$/).withMessage('USN must be 5-20 letters and numbers'),
    f(body('branch')).isString().trim().notEmpty().withMessage('Branch is required'),
    f(body('semester')).isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
    f(body('phone')).isString().matches(/^\d{10}$/).withMessage('Phone number must have 10 digits'),
  ];
};

// ---------- Authentication ----------
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
});
router.post('/auth/register', authLimiter, validate([text('name', 'Full name'), email, password('password'), ...profileRules(false)]), auth.register);
router.post('/auth/login', authLimiter, validate([email, text('password', 'Password')]), auth.login);

router.use(protect); // everything below needs a valid token

router.get('/auth/me', auth.me);
router.put('/auth/password', validate([text('currentPassword', 'Current password'), password('newPassword')]), auth.changePassword);

// ---------- Student ----------
router.get('/students/profile', allow('student'), student.getProfile);
router.put('/students/profile', allow('student'), validate([...profileRules(true), body('skills').optional().isArray()]), student.updateProfile);
router.get('/students/analytics', allow('student'), student.analytics);
router.get('/students/:id', allow('officer', 'admin'), student.viewStudent);

// ---------- Career goals ----------
const goalRules = (creating) => [
  creating ? text('title', 'Goal title') : body('title').optional().isString().trim().notEmpty().withMessage('Goal title is required'),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Choose a priority'),
  body('jobRole').optional({ values: 'falsy' }).isMongoId().withMessage('Choose a job role'),
  body('targetDate').optional({ values: 'falsy' }).isISO8601().withMessage('Enter a valid date'),
  body('progress').optional().isInt({ min: 0, max: 100 }).withMessage('Progress must be 0 to 100'),
  body('skills').optional().isArray(), body('milestones').optional().isArray(), body('completed').optional().isBoolean(),
];
router.route('/goals').get(allow('student'), student.listGoals).post(allow('student'), validate(goalRules(true)), student.createGoal);
router.post('/goals/select', allow('student'), validate([body('jobRole').isMongoId().withMessage('Choose a job role')]), student.selectRole);
router.route('/goals/:id').put(allow('student'), validate(goalRules(false)), student.updateGoal).delete(allow('student'), student.deleteGoal);

// ---------- Resume ----------
router.route('/resume').get(allow('student'), resume.get).post(allow('student'), upload, resume.save).delete(allow('student'), resume.remove);
router.get('/resume/file', allow('student'), resume.download);

// ---------- Interviewer availability ----------
router.route('/availability').get(allow('officer'), booking.getAvailability).put(allow('officer'), validate([
  body('days').isArray().withMessage('Choose working days'), body('times').isArray().withMessage('Choose time slots'),
  body('leaveDates').isArray(), body('leaveDates.*').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Invalid leave date'),
]), booking.saveAvailability);

// ---------- Job roles, categories, questions ----------
const roleRules = [text('title', 'Title'), text('description', 'Description')];
router.route('/roles').get(content.listRoles).post(allow('admin'), validate(roleRules), content.createRole);
router.route('/roles/:id').put(allow('admin'), validate(roleRules), content.updateRole).delete(allow('admin'), content.deleteRole);
const catRules = [text('name', 'Name'), body('kind').optional().isIn(['question', 'interview'])];
router.route('/categories').get(content.listCategories).post(allow('admin'), validate(catRules), content.createCategory);
router.route('/categories/:id').put(allow('admin'), validate(catRules), content.updateCategory).delete(allow('admin'), content.deleteCategory);
const qRules = [text('text', 'Question'), body('category').isMongoId().withMessage('Choose a category'), body('difficulty').isIn(DIFFICULTIES).withMessage('Choose a difficulty')];
router.route('/questions').get(content.listQuestions).post(allow('admin'), validate(qRules), content.createQuestion);
router.route('/questions/:id').put(allow('admin'), validate(qRules), content.updateQuestion).delete(allow('admin'), content.deleteQuestion);
router.put('/questions/:id/answer', allow('student'), validate([body('bookmarked').optional().isBoolean(), body('answer').optional().isString().isLength({ max: 5000 }), body('completed').optional().isBoolean()]), content.saveAnswer);

// ---------- Interview booking and evaluation ----------
router.get('/bookings/dates', allow('student'), booking.dates);
router.get('/bookings/slots', allow('student'), validate([query('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Choose a date')]), booking.slots);
router.route('/bookings').get(booking.list).post(allow('student'), validate([
  body('officer').isMongoId().withMessage('Choose an interviewer'),
  body('category').isMongoId().withMessage('Choose a category'),
  body('jobRole').isMongoId().withMessage('Choose a job role'),
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Choose a date'),
  body('time').matches(/^\d{2}:\d{2}$/).withMessage('Choose a time slot'),
]), booking.create);
router.get('/bookings/:id', booking.getOne);
router.put('/bookings/:id/confirm', allow('officer', 'admin'), booking.confirm);
router.put('/bookings/:id/cancel', booking.cancel);
router.post('/bookings/:id/evaluation', allow('officer'), validate([
  text('comments', 'Comments'), text('strengths', 'Strengths'), text('improvements', 'Areas of improvement'),
]), booking.evaluate);

// ---------- Admin ----------
router.get('/admin/stats', allow('admin'), admin.stats);
router.route('/admin/users').get(allow('admin'), admin.users)
  .post(allow('admin'), validate([text('name', 'Name'), email, password('password'), body('role').isIn(['officer', 'admin']).withMessage('Choose a role')]), admin.createUser);
router.route('/admin/users/:id')
  .put(allow('admin'), validate([body('isActive').optional().isBoolean(), body('email').optional().isEmail()]), admin.updateUser)
  .delete(allow('admin'), admin.deleteUser);

module.exports = router;
