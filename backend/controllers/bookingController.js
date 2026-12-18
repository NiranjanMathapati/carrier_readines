const User = require('../models/User');
const Category = require('../models/Category');
const JobRole = require('../models/JobRole');
const InterviewBooking = require('../models/InterviewBooking');
const InterviewEvaluation = require('../models/InterviewEvaluation');
const Availability = require('../models/Availability');
const { TIME_SLOTS, BOOKING_WINDOW_DAYS, CANCEL_NOTICE_HOURS, RUBRIC } = require('../config/constants');
const { ApiError, toDateString, slotStart, addDays, weekday } = require('../utils/helpers');

const populated = (query) =>
  query.populate('student officer', 'name email').populate('category', 'name').populate('jobRole', 'title');

function checkDate(date) {
  const today = toDateString();
  if (date < today || date > addDays(today, BOOKING_WINDOW_DAYS)) throw new ApiError(400, `Choose a date within the next ${BOOKING_WINDOW_DAYS} days`);
  if (weekday(date) === 0) throw new ApiError(400, 'Interviews are not held on Sundays');
}

// Active interviewers with their weekly hours (all hours if none have been set)
async function loadInterviewers() {
  const [officers, hours] = await Promise.all([
    User.find({ role: 'officer', isActive: true }).select('name').sort({ name: 1 }),
    Availability.find(),
  ]);
  return officers.map((o) => ({
    id: String(o._id), name: o.name,
    hours: hours.find((h) => String(h.officer) === String(o._id)) || { days: [1, 2, 3, 4, 5, 6], times: TIME_SLOTS, leaveDates: [] },
  }));
}

const works = (o, date, time) => o.hours.days.includes(weekday(date)) && o.hours.times.includes(time) && !o.hours.leaveDates.includes(date);

function slotsFor(date, interviewers, booked, userId) {
  return TIME_SLOTS.map((time) => {
    const same = booked.filter((b) => b.date === date && b.time === time);
    const mine = same.some((b) => String(b.student) === String(userId));
    const past = slotStart(date, time) <= new Date();
    const onDuty = interviewers.filter((o) => works(o, date, time));
    const free = past || mine ? [] : onDuty.filter((o) => !same.some((b) => String(b.officer) === o.id));
    let reason = '';
    if (mine) reason = 'Booked by you';
    else if (past) reason = 'Time has passed';
    else if (!onDuty.length) reason = 'No interviewer';
    else if (!free.length) reason = 'Fully booked';
    return { time, reason, officers: free.map((o) => ({ id: o.id, name: o.name })) };
  });
}

// Free slots for one date
exports.slots = async (req, res) => {
  const date = String(req.query.date);
  checkDate(date);
  const [interviewers, booked] = await Promise.all([loadInterviewers(), InterviewBooking.find({ date, active: true })]);
  res.json(slotsFor(date, interviewers, booked, req.user._id));
};

// Number of open slots on each date of the booking window, used by the calendar
exports.dates = async (req, res) => {
  const today = toDateString();
  const [interviewers, booked] = await Promise.all([
    loadInterviewers(), InterviewBooking.find({ date: { $gte: today }, active: true }),
  ]);
  const dates = {};
  for (let i = 0; i <= BOOKING_WINDOW_DAYS; i += 1) {
    const date = addDays(today, i);
    dates[date] = weekday(date) === 0 ? 0 : slotsFor(date, interviewers, booked, req.user._id).filter((s) => s.officers.length).length;
  }
  res.json({ today, interviewers: interviewers.length, dates });
};

exports.create = async (req, res) => {
  const { officer, category, jobRole, date, time, notes } = req.body;
  checkDate(date);
  if (slotStart(date, time) <= new Date()) throw new ApiError(400, 'That time has already passed');
  const [o, c, r] = await Promise.all([
    User.findOne({ _id: officer, role: 'officer', isActive: true }), Category.findOne({ _id: category, kind: 'interview' }), JobRole.findById(jobRole),
  ]);
  if (!o || !c || !r) throw new ApiError(400, 'Please choose a valid interviewer, category and job role');
  const interviewer = (await loadInterviewers()).find((i) => i.id === String(officer));
  if (!TIME_SLOTS.includes(time) || !works(interviewer, date, time)) throw new ApiError(400, 'The interviewer is not available at that time');
  if (await InterviewBooking.exists({ officer, date, time, active: true })) throw new ApiError(409, 'That slot has just been booked. Choose another one.');
  if (await InterviewBooking.exists({ student: req.user._id, date, time, active: true })) throw new ApiError(409, 'You already have an interview at that time');
  let booking;
  try {
    booking = await InterviewBooking.create({ student: req.user._id, officer, category, jobRole, date, time, notes });
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, 'That slot has just been booked. Choose another one.');
    throw err;
  }
  res.status(201).json(await populated(InterviewBooking.findById(booking._id)));
};

// Students see their own, officers see assigned ones, admin sees all
exports.list = async (req, res) => {
  const filter = {};
  if (req.user.role === 'student') filter.student = req.user._id;
  if (req.user.role === 'officer') filter.officer = req.user._id;
  res.json(await populated(InterviewBooking.find(filter)).sort({ date: -1, time: -1 }));
};

// Loads a booking and makes sure the logged-in user is allowed to see it
async function findOwned(req) {
  const booking = await InterviewBooking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Interview not found');
  const me = String(req.user._id);
  if (req.user.role !== 'admin' && String(booking.student) !== me && String(booking.officer) !== me) {
    throw new ApiError(403, 'You do not have access to this interview');
  }
  return booking;
}

exports.getOne = async (req, res) => {
  const booking = await findOwned(req);
  const [full, evaluation] = await Promise.all([
    populated(InterviewBooking.findById(booking._id)),
    InterviewEvaluation.findOne({ booking: booking._id }),
  ]);
  res.json({ booking: full, evaluation, rubric: RUBRIC });
};

exports.confirm = async (req, res) => {
  const booking = await findOwned(req);
  if (!['Pending', 'Confirmed'].includes(booking.status)) throw new ApiError(400, `A ${booking.status.toLowerCase()} interview cannot be confirmed`);
  booking.status = 'Confirmed';
  if (req.body.meetingInfo !== undefined) booking.meetingInfo = req.body.meetingInfo;
  await booking.save();
  res.json({ message: 'Interview confirmed' });
};

exports.cancel = async (req, res) => {
  const booking = await findOwned(req);
  if (!['Pending', 'Confirmed'].includes(booking.status)) throw new ApiError(400, `A ${booking.status.toLowerCase()} interview cannot be cancelled`);
  const hoursLeft = (slotStart(booking.date, booking.time) - new Date()) / 36e5;
  if (req.user.role === 'student' && hoursLeft < CANCEL_NOTICE_HOURS) {
    throw new ApiError(400, `Interviews can only be cancelled at least ${CANCEL_NOTICE_HOURS} hours in advance`);
  }
  booking.status = 'Cancelled';
  booking.active = false;
  await booking.save();
  res.json({ message: 'Interview cancelled' });
};

exports.evaluate = async (req, res) => {
  const booking = await findOwned(req);
  const { scores, comments, strengths, improvements, recommendations } = req.body;
  const clean = {};
  for (const r of RUBRIC) {
    const v = Number(scores?.[r.key]);
    if (scores?.[r.key] === '' || scores?.[r.key] == null || !Number.isFinite(v) || v < 0 || v > r.max) {
      throw new ApiError(400, `${r.label} must be between 0 and ${r.max}`);
    }
    clean[r.key] = v;
  }
  // Only a confirmed interview can move to completed (this also blocks a second submission)
  const moved = await InterviewBooking.findOneAndUpdate({ _id: booking._id, status: 'Confirmed' }, { status: 'Completed' });
  if (!moved) throw new ApiError(400, 'Only a confirmed interview that has not been evaluated can be submitted');
  const total = Object.values(clean).reduce((a, b) => a + b, 0);
  const max = RUBRIC.reduce((a, r) => a + r.max, 0);
  try {
    const evaluation = await InterviewEvaluation.create({
      booking: booking._id, student: booking.student, officer: booking.officer, scores: clean,
      total, percentage: Math.round((total / max) * 100), comments, strengths, improvements, recommendations,
    });
    res.status(201).json(evaluation);
  } catch (err) {
    await InterviewBooking.updateOne({ _id: booking._id }, { status: 'Confirmed' });
    throw err;
  }
};

// An interviewer's own weekly hours
exports.getAvailability = async (req, res) => {
  const saved = await Availability.findOne({ officer: req.user._id });
  res.json({ ...(saved ? saved.toObject() : { days: [1, 2, 3, 4, 5, 6], times: TIME_SLOTS, leaveDates: [] }), allTimes: TIME_SLOTS });
};
exports.saveAvailability = async (req, res) => {
  const { days, times, leaveDates } = req.body;
  await Availability.findOneAndUpdate(
    { officer: req.user._id },
    { days, times: times.filter((t) => TIME_SLOTS.includes(t)), leaveDates },
    { upsert: true, runValidators: true }
  );
  res.json({ message: 'Availability saved' });
};
