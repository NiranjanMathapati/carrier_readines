const { Schema, model } = require('mongoose');

// One snapshot per student per day, used for the readiness trend chart
const progressSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    readiness: { type: Number, required: true },
    averageScore: { type: Number, default: 0 },
    questionsCompleted: { type: Number, default: 0 },
    interviewsCompleted: { type: Number, default: 0 },
  },
  { timestamps: true }
);
progressSchema.index({ student: 1, date: 1 }, { unique: true });

module.exports = model('ProgressRecord', progressSchema);
