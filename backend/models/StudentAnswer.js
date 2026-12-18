const { Schema, model } = require('mongoose');

const answerSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    question: { type: Schema.Types.ObjectId, ref: 'InterviewQuestion', required: true },
    answer: { type: String, default: '', maxlength: 5000 },
    completed: { type: Boolean, default: false },
    bookmarked: { type: Boolean, default: false },
  },
  { timestamps: true }
);
answerSchema.index({ student: 1, question: 1 }, { unique: true });

module.exports = model('StudentAnswer', answerSchema);
