// Values shared across the backend
module.exports = {
  ROLES: ['student', 'admin', 'officer'],
  STATUSES: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
  DIFFICULTIES: ['Easy', 'Medium', 'Hard'],
  TIMEZONE_OFFSET: '+05:30', // Asia/Kolkata (no daylight saving)
  TIME_SLOTS: ['09:30', '10:30', '11:30', '14:00', '15:00', '16:00'],
  BOOKING_WINDOW_DAYS: 30,
  CANCEL_NOTICE_HOURS: 2,
  RUBRIC: [
    { key: 'technicalKnowledge', label: 'Technical Knowledge', max: 25 },
    { key: 'problemSolving', label: 'Problem-Solving Ability', max: 20 },
    { key: 'communication', label: 'Communication Skills', max: 20 },
    { key: 'confidence', label: 'Confidence', max: 15 },
    { key: 'logicalThinking', label: 'Logical Thinking', max: 10 },
    { key: 'overallApproach', label: 'Overall Approach', max: 10 },
  ],
  // Weights of the readiness score (total = 100)
  READINESS_WEIGHTS: { interview: 35, questions: 25, skills: 20, goal: 10, participation: 10 },
  TARGET_INTERVIEWS: 5,
};
