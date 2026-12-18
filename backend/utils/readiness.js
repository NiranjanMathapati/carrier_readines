// Calculates the readiness score and all analytics for one student
const StudentProfile = require('../models/StudentProfile');
const CareerGoal = require('../models/CareerGoal');
const StudentAnswer = require('../models/StudentAnswer');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewBooking = require('../models/InterviewBooking');
const InterviewEvaluation = require('../models/InterviewEvaluation');
const ProgressRecord = require('../models/ProgressRecord');
const Category = require('../models/Category');
const Resume = require('../models/Resume');
const { READINESS_WEIGHTS: W, TARGET_INTERVIEWS, RUBRIC } = require('../config/constants');
const { average, toDateString } = require('./helpers');

function profileCompletion(user, p) {
  if (!p) return 0;
  const checks = [user.name, user.email, p.usn, p.branch, p.semester, p.phone, p.college, p.bio,
    p.linkedin || p.github, p.targetRole, p.skills.length];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

async function buildAnalytics(user) {
  const id = user._id;
  const [profile, goals, resume, answers, totalQuestions, bookings, evaluations, categories] = await Promise.all([
    StudentProfile.findOne({ user: id }).populate('targetRole'),
    CareerGoal.find({ student: id }).sort({ targetDate: 1 }),
    Resume.findOne({ student: id }),
    StudentAnswer.find({ student: id }).populate('question', 'category'),
    InterviewQuestion.countDocuments(),
    InterviewBooking.find({ student: id }).populate('category', 'name').populate('officer', 'name')
      .populate('jobRole', 'title').sort({ date: 1, time: 1 }),
    InterviewEvaluation.find({ student: id }).populate({ path: 'booking', populate: { path: 'category', select: 'name' } }),
    Category.find({ kind: 'question' }).sort({ name: 1 }),
  ]);
  // oldest interview first
  evaluations.sort((a, b) => `${a.booking.date}${a.booking.time}`.localeCompare(`${b.booking.date}${b.booking.time}`));

  const completedAnswers = answers.filter((a) => a.completed && a.question);
  const averageScore = average(evaluations.map((e) => e.percentage));

  const criteria = RUBRIC.map((r) => ({
    key: r.key,
    label: r.label,
    percentage: average(evaluations.map((e) => (e.scores[r.key] / r.max) * 100)),
  }));
  const pct = (key) => criteria.find((c) => c.key === key).percentage;

  // Skill assessment = self-rating against the target role's technical skills
  const required = profile?.targetRole?.technicalSkills || [];
  const rated = required.length ? required : (profile?.skills || []).map((s) => s.name);
  const skillProgress = rated.map((name) => ({
    name,
    rating: profile?.skills?.find((s) => s.name.toLowerCase() === name.toLowerCase())?.rating || 0,
  }));

  // 30 completed questions counts as full preparation
  const questionTarget = Math.min(30, totalQuestions);
  const completedInterviews = evaluations.length;
  const goalCompletion = average(goals.map((g) => g.progress));

  const parts = {
    interview: averageScore,
    questions: questionTarget ? Math.min(100, Math.round((completedAnswers.length / questionTarget) * 100)) : 0,
    skills: average(skillProgress.map((s) => s.rating * 20)),
    goal: goalCompletion,
    participation: Math.min(100, Math.round((completedInterviews / TARGET_INTERVIEWS) * 100)),
  };
  const readiness = Math.round(Object.keys(W).reduce((sum, k) => sum + (parts[k] * W[k]) / 100, 0));

  const byCategory = {};
  evaluations.forEach((e) => (byCategory[e.booking.category?.name || 'Other'] ||= []).push(e.percentage));
  const categoryScores = Object.entries(byCategory)
    .map(([name, list]) => ({ name, score: average(list), interviews: list.length }))
    .sort((a, b) => b.score - a.score);

  const questionCounts = await InterviewQuestion.aggregate([{ $group: { _id: '$category', total: { $sum: 1 } } }]);
  const preparation = categories.map((c) => ({
    name: c.name,
    total: questionCounts.find((q) => String(q._id) === String(c._id))?.total || 0,
    completed: completedAnswers.filter((a) => String(a.question.category) === String(c._id)).length,
  }));

  const improvementAreas = [];
  if (completedInterviews) criteria.filter((c) => c.percentage < 70).forEach((c) => improvementAreas.push(`${c.label} (${c.percentage}%)`));
  skillProgress.filter((s) => s.rating < 3).slice(0, 4).forEach((s) => improvementAreas.push(`${s.name} (self-rating ${s.rating}/5)`));

  const nextSteps = [];
  if (!profile?.targetRole) nextSteps.push({ text: 'Choose a target job role', link: '/student/roles' });
  if (skillProgress.some((s) => !s.rating)) nextSteps.push({ text: 'Rate your skills in your profile', link: '/student/profile' });
  if (parts.questions < 100) nextSteps.push({ text: 'Practise more questions from the question bank', link: '/student/questions' });
  if (completedInterviews < TARGET_INTERVIEWS) nextSteps.push({ text: `Book a mock interview (${completedInterviews}/${TARGET_INTERVIEWS} completed)`, link: '/student/book' });
  if (!goals.length) nextSteps.push({ text: 'Create your first career goal', link: '/student/goals' });
  else if (goalCompletion < 100) nextSteps.push({ text: 'Make progress on your career goals', link: '/student/goals' });
  if (!resume) nextSteps.push({ text: 'Upload your resume', link: '/student/resume' });

  // Recommended skills: weakest of the target role's skills plus unfinished goal skills
  const recommendedSkills = [...new Set([
    ...skillProgress.filter((s) => s.rating < 3).map((s) => s.name),
    ...goals.filter((g) => !g.completed).flatMap((g) => g.skills.filter((s) => !s.done).map((s) => s.name)),
  ])].slice(0, 8);

  const today = toDateString();
  await ProgressRecord.updateOne(
    { student: id, date: today },
    { readiness, averageScore, questionsCompleted: completedAnswers.length, interviewsCompleted: completedInterviews },
    { upsert: true }
  );
  const history = await ProgressRecord.find({ student: id }).sort({ date: 1 }).limit(60);

  return {
    profileCompletion: profileCompletion(user, profile),
    targetRole: profile?.targetRole?.title || null,
    goalCompletion,
    activeGoals: goals.filter((g) => !g.completed).length,
    completedGoals: goals.filter((g) => g.completed).length,
    currentGoal: goals.find((g) => !g.completed && String(g.jobRole) === String(profile?.targetRole?._id))?.title
      || goals.find((g) => !g.completed)?.title || null,
    resume: resume && { name: resume.originalName, uploadedAt: resume.uploadedAt },
    recommendedSkills,
    questionsRemaining: Math.max(0, totalQuestions - completedAnswers.length),
    readiness,
    breakdown: Object.keys(W).map((k) => ({ key: k, weight: W[k], value: parts[k] })),
    totalInterviews: bookings.filter((b) => b.status !== 'Cancelled').length,
    completedInterviews,
    upcoming: bookings.filter((b) => ['Pending', 'Confirmed'].includes(b.status) && b.date >= today),
    averageScore,
    technicalProgress: completedInterviews ? Math.round((pct('technicalKnowledge') + pct('problemSolving')) / 2) : 0,
    communicationProgress: pct('communication'),
    criteria,
    skillProgress,
    categoryScores,
    best: categoryScores[0] || null,
    weakest: categoryScores.length > 1 ? categoryScores[categoryScores.length - 1] : null,
    trend: evaluations.map((e, i) => ({ label: `#${i + 1} ${e.booking.date.slice(5)}`, score: e.percentage, category: e.booking.category?.name })),
    history: history.map((h) => ({ date: h.date.slice(5), readiness: h.readiness })),
    recentFeedback: [...evaluations].reverse().slice(0, 3).map((e) => ({
      bookingId: e.booking._id, category: e.booking.category?.name, date: e.booking.date,
      percentage: e.percentage, comments: e.comments,
    })),
    questionsCompleted: completedAnswers.length,
    totalQuestions,
    preparation,
    improvementAreas,
    nextSteps,
  };
}

module.exports = { buildAnalytics };
