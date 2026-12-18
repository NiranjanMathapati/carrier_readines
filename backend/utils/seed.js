// Clears the database and fills it with demo data: npm run seed
require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Category = require('../models/Category');
const JobRole = require('../models/JobRole');
const CareerGoal = require('../models/CareerGoal');
const InterviewQuestion = require('../models/InterviewQuestion');
const StudentAnswer = require('../models/StudentAnswer');
const InterviewBooking = require('../models/InterviewBooking');
const InterviewEvaluation = require('../models/InterviewEvaluation');
const ProgressRecord = require('../models/ProgressRecord');
const bootstrap = require('./bootstrap');
const { toDateString } = require('./helpers');
const { RUBRIC } = require('../config/constants');

// A date n days from today, never a Sunday
function day(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  if (d.getDay() === 0) d.setDate(d.getDate() + (n < 0 ? -1 : 1));
  return toDateString(d);
}

async function seed() {
  await connectDB();
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));

  await bootstrap(); // categories, job roles, questions, admin and interviewers
  const password = await bcrypt.hash(process.env.DEMO_PASSWORD || 'Demo@1234', 10);
  const user = (name, email, role) => User.create({ name, email, role, password });
  const officer = await User.findOne({ email: 'officer@careerready.com' });
  const officer2 = await User.findOne({ email: 'rahul.officer@careerready.com' });
  const roleDocs = await JobRole.find();
  const roleByTitle = (t) => roleDocs.find((r) => r.title === t);
  const catDocs = Object.fromEntries((await Category.find({ kind: 'interview' })).map((c) => [c.name, c]));
  const qDocs = await InterviewQuestion.find();

  const students = [
    ['Aisha Sharma', 'student@careerready.com', '2KD23CS001', 'Computer Science (AI)', 'Full Stack Developer'],
    ['Arjun Patil', 'arjun@careerready.com', '2KD23CS014', 'Computer Science', 'Software Development Engineer'],
    ['Sneha Joshi', 'sneha@careerready.com', '2KD23IS022', 'Information Science', 'Data Analyst'],
    ['Kiran Naik', 'kiran@careerready.com', '2KD23EC031', 'Electronics and Communication', 'Backend Developer'],
  ];
  const made = [];
  for (const [i, [name, email, usn, branch, target]] of students.entries()) {
    const u = await user(name, email, 'student');
    const r = roleByTitle(target);
    await StudentProfile.create({
      user: u._id, usn, branch, semester: 5, phone: `987654321${i}`, college: 'Demo Institute of Technology',
      bio: 'Preparing for campus placements.', github: 'https://github.com/', targetRole: r._id,
      skills: r.technicalSkills.map((name2, k) => ({ name: name2, rating: 2 + ((k + i) % 3) })),
    });
    await CareerGoal.create({
      student: u._id, jobRole: r._id, title: `Become job ready as a ${r.title}`, targetDate: day(120), priority: 'High',
      progress: Math.round(100 / r.preparationTopics.length),
      milestones: r.preparationTopics.map((t, k) => ({ text: `Prepare: ${t}`, done: k === 0 })),
    });
    made.push({ u, r });
  }

  const demo = made[0];
  await StudentAnswer.insertMany(
    qDocs.filter((q, i) => i % 5 === 0).map((q) => ({ student: demo.u._id, question: q._id, completed: true, answer: 'My practice answer: key points and one example.' }))
  );

  const book = (s, cat, date, time, status, who = officer) => InterviewBooking.create({
    student: s.u._id, officer: who._id, category: catDocs[cat]._id, jobRole: s.r._id, date, time, status,
    meetingInfo: status === 'Confirmed' ? 'Placement Cell, Room 204' : '',
  });

  async function completed(s, cat, date, time, marks) {
    const b = await book(s, cat, date, time, 'Completed');
    const scores = Object.fromEntries(RUBRIC.map((r, i) => [r.key, marks[i]]));
    const total = marks.reduce((a, c) => a + c, 0);
    await InterviewEvaluation.create({
      booking: b._id, student: s.u._id, officer: officer._id, scores, total, percentage: total,
      comments: 'Good attempt. Explanations are getting clearer with practice.',
      strengths: 'Positive attitude and sound fundamentals.',
      improvements: 'Structure answers and give concrete examples.',
      recommendations: 'Practise two questions daily and book another interview.',
    });
  }
  await completed(demo, 'HR Interview', day(-35), '10:30', [14, 11, 12, 9, 6, 6]);
  await completed(demo, 'Coding and DSA Interview', day(-24), '11:30', [16, 12, 13, 10, 6, 6]);
  await completed(demo, 'Database and SQL Interview', day(-13), '14:00', [19, 14, 14, 11, 7, 7]);
  await completed(demo, 'Technical Interview', day(-4), '15:00', [21, 16, 15, 12, 8, 8]);
  await completed(made[1], 'Coding and DSA Interview', day(-8), '09:30', [18, 13, 12, 10, 7, 7]);
  await book(demo, 'Technical Interview', day(3), '10:30', 'Confirmed');
  await book(demo, 'HR Interview', day(6), '14:00', 'Pending', officer2);
  await book(made[1], 'Project-Based Interview', day(2), '11:30', 'Confirmed');
  await book(made[2], 'Aptitude Interview', day(4), '09:30', 'Pending');

  // Past readiness snapshots so the trend chart has data
  await ProgressRecord.insertMany([[-35, 28], [-24, 37], [-13, 46], [-4, 55]].map(([n, readiness]) => ({ student: demo.u._id, date: day(n), readiness })));

  console.log(`Seeded ${roleDocs.length} roles, ${qDocs.length} questions and demo accounts.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
