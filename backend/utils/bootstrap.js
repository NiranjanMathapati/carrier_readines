// Adds any missing starter data when the server starts. It never deletes or overwrites student data.
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Category = require('../models/Category');
const JobRole = require('../models/JobRole');
const InterviewQuestion = require('../models/InterviewQuestion');
const Availability = require('../models/Availability');
const CareerGoal = require('../models/CareerGoal');
const Meta = require('../models/Meta');
const data = require('./data');
const { TIME_SLOTS } = require('../config/constants');

const VERSION = 2;
const insertMissing = (Model, filter, doc) => Model.updateOne(filter, { $setOnInsert: doc }, { upsert: true });

// Older databases had indexes that would block multiple goals and repeated category names
async function upgradeOldData() {
  await Category.collection.updateMany({ kind: { $exists: false } }, { $set: { kind: 'question' } });
  await Category.syncIndexes();
  await CareerGoal.syncIndexes();
  const old = await CareerGoal.collection.find({ title: { $exists: false } }).toArray();
  for (const g of old) {
    await CareerGoal.collection.updateOne(
      { _id: g._id },
      { $set: { title: g.statement || 'Career goal', description: '', priority: 'Medium', skills: [], progress: 0, completed: false } }
    );
  }
}

async function loadStarterData() {
  for (const name of data.questionCategories) await insertMissing(Category, { name, kind: 'question' }, { description: `${name} questions` });
  for (const name of data.interviewCategories) await insertMissing(Category, { name, kind: 'interview' }, { description: name });

  for (const role of data.roles) {
    const existing = await JobRole.findOne({ title: role.title });
    if (!existing) await JobRole.create(role);
    else if (!existing.roadmap.length) await existing.set(role).save(); // fill in the new fields
  }

  const roleIds = new Map((await JobRole.find()).map((r) => [r.title, r._id]));
  const categoryIds = new Map((await Category.find({ kind: 'question' })).map((c) => [c.name, c._id]));
  const known = new Set((await InterviewQuestion.find().select('text')).map((q) => q.text));
  await InterviewQuestion.insertMany(
    data.questions.filter((q) => !known.has(q.text)).map((q) => ({
      ...q, category: categoryIds.get(q.category), roles: q.roles.map((t) => roleIds.get(t)).filter(Boolean),
    }))
  );
}

async function createStaffAccounts() {
  if (process.env.SEED_DEMO_ACCOUNTS === 'false' || (process.env.NODE_ENV === 'production' && process.env.SEED_DEMO_ACCOUNTS !== 'true')) return;
  const password = await bcrypt.hash(process.env.DEMO_PASSWORD || 'Demo@1234', 10);
  const add = (name, email, role) => insertMissing(User, { email }, { name, role, password, isActive: true });
  if (!(await User.exists({ role: 'admin' }))) await add('Admin User', 'admin@careerready.com', 'admin');
  if (!(await User.exists({ role: 'officer' }))) {
    await add('Prof. Meera Kulkarni', 'officer@careerready.com', 'officer');
    await add('Mr. Rahul Desai', 'rahul.officer@careerready.com', 'officer');
  }
  // Every interviewer gets default weekly hours, which they can change later
  for (const officer of await User.find({ role: 'officer' })) {
    await insertMissing(Availability, { officer: officer._id }, { days: [1, 2, 3, 4, 5, 6], times: TIME_SLOTS, leaveDates: [] });
  }
}

module.exports = async function bootstrap() {
  await upgradeOldData();
  const meta = await Meta.findOne({ key: 'starterData' });
  const empty = !(await JobRole.exists({})) || !(await InterviewQuestion.exists({})) || !(await Category.exists({ kind: 'interview' }));
  if (empty || !meta || meta.value < VERSION) {
    await loadStarterData();
    await Meta.updateOne({ key: 'starterData' }, { value: VERSION }, { upsert: true });
    console.log(`Starter data ready: ${await JobRole.countDocuments()} job roles, ${await InterviewQuestion.countDocuments()} questions`);
  }
  await createStaffAccounts();
};
