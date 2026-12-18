const { Schema, model } = require('mongoose');
const { RUBRIC } = require('../config/constants');

const scores = {};
RUBRIC.forEach((r) => (scores[r.key] = { type: Number, required: true, min: 0, max: r.max }));

const evaluationSchema = new Schema(
  {
    booking: { type: Schema.Types.ObjectId, ref: 'InterviewBooking', required: true, unique: true },
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    officer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    scores,
    total: { type: Number, required: true },
    percentage: { type: Number, required: true },
    comments: { type: String, required: true },
    strengths: { type: String, required: true },
    improvements: { type: String, required: true },
    recommendations: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = model('InterviewEvaluation', evaluationSchema);
