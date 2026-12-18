// End-to-end test of the six main workflows: npm test
// Uses a separate database (<name>_test), so your demo data is not touched.
process.env.NODE_ENV = 'test';
require('dotenv').config();
const assert = require('assert');
const mongoose = require('mongoose');
const app = require('../app');
const fs = require('fs');
const path = require('path');
const connectDB = require('../config/db');
const bootstrap = require('../utils/bootstrap');
const { toDateString, addDays, weekday } = require('../utils/helpers');
const bcrypt = require('bcrypt');

let base;
let passed = 0;

async function api(method, url, token, body) {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}
function check(name, condition, info) {
  assert.ok(condition, `FAILED: ${name} ${info ? JSON.stringify(info) : ''}`);
  passed += 1;
  console.log('  ok -', name);
}
const login = async (email, password = 'Test@1234') => (await api('POST', '/auth/login', null, { email, password })).data.token;

async function run() {
  // Use an explicitly supplied, uniquely named database. Never drop the application database.
  if (!process.env.TEST_MONGO_URI) throw new Error('Set TEST_MONGO_URI to a dedicated test MongoDB server.');
  const uri = new URL(process.env.TEST_MONGO_URI);
  if (!['mongodb:', 'mongodb+srv:'].includes(uri.protocol)) throw new Error('Invalid TEST_MONGO_URI.');
  uri.pathname = '/careerready_test_' + require('crypto').randomBytes(8).toString('hex');
  process.env.MONGO_URI = uri.toString();
  await connectDB();
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
  const User = mongoose.model('User');
  const password = await bcrypt.hash('Test@1234', 10);
  await User.create([
    { name: 'Admin', email: 'admin@test.com', role: 'admin', password },
    { name: 'Officer', email: 'officer@test.com', role: 'officer', password },
    { name: 'Other Officer', email: 'other@test.com', role: 'officer', password },
  ]);
  process.env.SEED_DEMO_ACCOUNTS = 'false';
  await bootstrap();
  const server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;

  const admin = await login('admin@test.com');
  const officer = await login('officer@test.com');
  const other = await login('other@test.com');
  const cat = (await api('POST', '/categories', admin, { name: 'Test Topic' })).data;
  const role = (await api('POST', '/roles', admin, { title: 'Developer', description: 'Builds software', technicalSkills: ['SQL'], preparationTopics: ['SQL'] })).data;
  const q = (await api('POST', '/questions', admin, { category: cat._id, text: 'What is a key?', difficulty: 'Easy' })).data;
  check('admin creates category, role and question', cat._id && role._id && q._id);

  console.log('Starter data');
  const roles = (await api('GET', '/roles', admin)).data;
  const bank = (await api('GET', '/questions', admin)).data;
  const types = (await api('GET', '/categories?kind=interview', admin)).data;
  check('12 predefined job roles', roles.length === 13 && roles.filter((r) => r.roadmap.length && r.languages.length).length === 12);
  check('over 100 questions with answers', bank.filter((x) => x.answer).length >= 100, bank.length);
  check('8 interview types', types.length === 8);
  await bootstrap();
  check('running setup again adds no duplicates', (await api('GET', '/questions', admin)).data.length === bank.length && (await api('GET', '/roles', admin)).data.length === 13);

  console.log('Workflow 1: registration');
  const form = { name: 'Test Student', email: 's1@test.com', password: 'Test@1234', usn: '2kd23cs099', branch: 'CS', semester: 5, phone: '9000000000' };
  check('student registers', (await api('POST', '/auth/register', null, { ...form, role: 'admin' })).status === 201);
  check('duplicate email rejected', (await api('POST', '/auth/register', null, form)).status === 409);
  check('duplicate USN rejected', (await api('POST', '/auth/register', null, { ...form, email: 's2@test.com' })).status === 409);
  check('weak password rejected', (await api('POST', '/auth/register', null, { ...form, email: 's3@test.com', password: 'abc' })).status === 400);
  const student = await login('s1@test.com');
  const me = (await api('GET', '/auth/me', student)).data.user;
  check('role cannot be chosen at registration', me.role === 'student');
  check('password hash never returned', !JSON.stringify((await api('GET', '/admin/users', admin)).data).includes('$2b$'));
  check('wrong password rejected', (await api('POST', '/auth/login', null, { email: 's1@test.com', password: 'Nope@1234' })).status === 401);
  check('no token is rejected', (await api('GET', '/students/analytics')).status === 401);
  check('student blocked from admin API', (await api('GET', '/admin/stats', student)).status === 403);

  console.log('Workflow 2: career goal');
  check('select target role', (await api('POST', '/goals/select', student, { jobRole: role._id })).status === 200);
  let a = (await api('GET', '/students/analytics', student)).data;
  check('dashboard shows target role', a.targetRole === 'Developer');

  console.log('Workflow 3: preparation');
  await api('PUT', `/questions/${q._id}/answer`, student, { answer: 'Uniquely identifies a row', completed: true });
  const list = (await api('GET', `/questions?category=${cat._id}&difficulty=Easy&search=key`, student)).data;
  check('filter, search and saved answer work', list.length === 1 && list[0].completed && list[0].myAnswer.startsWith('Uniquely'));
  a = (await api('GET', '/students/analytics', student)).data;
  check('preparation progress updates', a.questionsCompleted === 1);

  console.log('Workflow 4: booking');
  let date = addDays(toDateString(), 2);
  if (weekday(date) === 0) date = addDays(date, 1);
  const calendar = (await api('GET', '/bookings/dates', student)).data;
  check('calendar reports open slots', calendar.dates[date] === 6 && calendar.interviewers === 2, calendar.dates[date]);
  const interview = types.find((t) => t.name === 'Technical Interview');
  const slots = (await api('GET', `/bookings/slots?date=${date}`, student)).data;
  const slot = slots[0];
  const officerId = slot.officers.find((o) => o.name === 'Officer').id;
  const payload = { officer: officerId, category: interview._id, jobRole: role._id, date, time: slot.time };
  await api('POST', '/auth/register', null, { ...form, email: 's2@test.com', usn: '2KD23CS100' });
  const student2 = await login('s2@test.com');
  const both = await Promise.all([api('POST', '/bookings', student, payload), api('POST', '/bookings', student2, payload)]);
  check('simultaneous double booking: exactly one succeeds', both.map((r) => r.status).sort().join() === '201,409', both.map((r) => r.status));
  const winner = both[0].status === 201 ? student : student2;
  const loser = winner === student ? student2 : student;
  const booking = both.find((r) => r.status === 201).data;
  check('officer sees the booking', (await api('GET', '/bookings', officer)).data.some((b) => b._id === booking._id));
  check('another student cannot open it', (await api('GET', `/bookings/${booking._id}`, loser)).status === 403);
  check('another officer cannot open it', (await api('GET', `/bookings/${booking._id}`, other)).status === 403);

  const after = (await api('GET', `/bookings/slots?date=${date}`, loser)).data;
  check('booked interviewer removed from that slot only', after[0].officers.length === 1 && after[1].officers.length === 2);
  check('question category cannot be used to book', (await api('POST', '/bookings', loser, { ...payload, category: cat._id, time: slots[2].time })).status === 400);
  check('past date rejected', (await api('POST', '/bookings', loser, { ...payload, date: addDays(toDateString(), -1) })).status === 400);
  const hours = { days: [1, 2, 3, 4, 5, 6], times: ['09:30'], leaveDates: [date] };
  check('officer sets availability', (await api('PUT', '/availability', officer, hours)).status === 200);
  const limited = (await api('GET', `/bookings/slots?date=${date}`, loser)).data;
  check('leave date hides that officer', !limited.some((x) => x.officers.some((o) => o.name === 'Officer')));
  check('booking on leave date rejected', (await api('POST', '/bookings', loser, { ...payload, time: slots[2].time })).status === 400);
  await api('PUT', '/availability', officer, { ...hours, times: slots.map((x) => x.time), leaveDates: [] });

  console.log('Workflow 5: evaluation');
  const scores = { technicalKnowledge: 20, problemSolving: 15, communication: 16, confidence: 12, logicalThinking: 8, overallApproach: 9 };
  const evaluation = { scores, comments: 'Good', strengths: 'Clear', improvements: 'Depth' };
  check('cannot evaluate a pending interview', (await api('POST', `/bookings/${booking._id}/evaluation`, officer, evaluation)).status === 400);
  check('officer confirms', (await api('PUT', `/bookings/${booking._id}/confirm`, officer, { meetingInfo: 'Room 1' })).status === 200);
  check('marks above maximum rejected', (await api('POST', `/bookings/${booking._id}/evaluation`, officer, { ...evaluation, scores: { ...scores, confidence: 16 } })).status === 400);
  const result = await api('POST', `/bookings/${booking._id}/evaluation`, officer, evaluation);
  check('evaluation saved with total 80', result.status === 201 && result.data.total === 80 && result.data.percentage === 80, result.data);
  check('second submission rejected', (await api('POST', `/bookings/${booking._id}/evaluation`, officer, evaluation)).status === 400);
  check('status is Completed', (await api('GET', `/bookings/${booking._id}`, officer)).data.booking.status === 'Completed');

  console.log('Workflow 6: tracking');
  const view = (await api('GET', `/bookings/${booking._id}`, winner)).data;
  check('student reads feedback', view.evaluation.comments === 'Good');
  a = (await api('GET', '/students/analytics', winner)).data;
  check('analytics updated', a.averageScore === 80 && a.completedInterviews === 1 && a.readiness > 0 && a.trend.length === 1);

  console.log('Career goals');
  const goal = (await api('POST', '/goals', student, { title: 'Learn SQL', priority: 'High', targetDate: addDays(date, 30), skills: [{ name: 'Joins' }, { name: 'Indexes' }] })).data;
  check('goal created', goal._id && goal.progress === 0, goal);
  const edited = (await api('PUT', `/goals/${goal._id}`, student, { title: 'Master SQL', skills: [{ name: 'Joins', done: true }, { name: 'Indexes' }] })).data;
  check('goal edited and progress calculated', edited.title === 'Master SQL' && edited.progress === 50);
  check('goal marked completed', (await api('PUT', `/goals/${goal._id}`, student, { completed: true })).data.progress === 100);
  check('another student cannot edit it', (await api('PUT', `/goals/${goal._id}`, student2, { title: 'x' })).status === 404);
  check('another student cannot delete it', (await api('DELETE', `/goals/${goal._id}`, student2)).status === 404);
  check('another student does not see it', !(await api('GET', '/goals', student2)).data.some((g) => g._id === goal._id));
  check('goal deleted', (await api('DELETE', `/goals/${goal._id}`, student)).status === 200);

  console.log('Bookmarks');
  await api('PUT', `/questions/${q._id}/answer`, student, { bookmarked: true });
  check('saved filter', (await api('GET', '/questions?view=saved', student)).data.length === 1);
  check('bookmarks are private', (await api('GET', '/questions?view=saved', student2)).data.length === 0);
  const sde = roles.find((r) => r.title === 'Software Development Engineer');
  await api('POST', '/goals/select', student, { jobRole: sde._id });
  const rec = (await api('GET', '/questions?view=recommended', student)).data;
  check('recommended questions follow the role', rec.length > 20 && rec.every((x) => x.roles.some((r) => r._id === sde._id)));

  console.log('Resume');
  const send = async (token, name, buffer) => {
    const form = new FormData();
    form.append('resume', new Blob([buffer]), name);
    const res = await fetch(`${base}/resume`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
    return { status: res.status, data: await res.json() };
  };
  const fixture = (n) => fs.readFileSync(path.join(__dirname, 'fixtures', n));
  const stored = () => fs.readdirSync(path.join(__dirname, '..', 'uploads', 'resumes')).length;
  const download = (token) => fetch(`${base}/resume/file`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  const first = await send(student, 'cv.pdf', fixture('resume.pdf'));
  const count = stored();
  check('PDF uploaded and analysed', first.status === 201 && first.data.resume.analysis.skills.includes('React') && first.data.resume.analysis.education.length === 1, first.data);
  check('missing skills follow the target role', first.data.missing.includes('Algorithms') && !first.data.missing.includes('SQL'));
  check('storage name is not exposed', !JSON.stringify(first.data).includes('storedName'));
  const second = await send(student, 'cv.docx', fixture('resume.docx'));
  check('DOCX replaces the PDF', second.data.resume.originalName === 'cv.docx' && second.data.resume.analysis.projects.length === 1 && stored() === count, second.data);
  check('owner can download', Buffer.from(await (await download(student)).arrayBuffer()).equals(fixture('resume.docx')));
  check('other student gets no file', (await download(student2)).status === 404);
  check('no login, no file', (await download()).status === 401);
  check('officer cannot use resume routes', (await download(officer)).status === 403);
  check('wrong type rejected', (await send(student, 'cv.txt', Buffer.from('hello'))).status === 400);
  check('renamed file rejected', (await send(student, 'cv.pdf', Buffer.from('hello'))).status === 400);
  check('over 5 MB rejected', (await send(student, 'big.pdf', Buffer.alloc(5 * 1024 * 1024 + 1))).status === 400);
  const dash = (await api('GET', '/students/analytics', student)).data;
  check('dashboard reports resume and counts', dash.resume.name === 'cv.docx' && dash.questionsCompleted + dash.questionsRemaining === dash.totalQuestions);
  check('delete resume removes the file', (await api('DELETE', '/resume', student)).status === 200 && stored() === count - 1);

  console.log('Cancellation');
  const b2 = (await api('POST', '/bookings', loser, { ...payload, time: slots[1].time })).data;
  check('student cancels', (await api('PUT', `/bookings/${b2._id}/cancel`, loser)).status === 200);
  check('cancelled slot can be booked again', (await api('POST', '/bookings', winner, { ...payload, time: slots[1].time })).status === 201);

  await mongoose.connection.dropDatabase();
  server.close();
  await mongoose.disconnect();
  console.log(`\nAll ${passed} checks passed.`);
}

run().catch(async (err) => {
  console.error(err.message);
  await mongoose.disconnect();
  process.exit(1);
});
