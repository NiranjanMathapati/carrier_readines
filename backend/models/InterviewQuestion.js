const { Schema, model } = require('mongoose');
const { DIFFICULTIES } = require('../config/constants');

const questionSchema = new Schema(
  {
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    text: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: DIFFICULTIES, required: true },
    topic: { type: String, default: '' },
    answer: { type: String, default: '' }, // model answer or explanation
    hint: { type: String, default: '' },
    roles: [{ type: Schema.Types.ObjectId, ref: 'JobRole' }],
    tags: [String],
  },
  { timestamps: true }
);

module.exports = model('InterviewQuestion', questionSchema);
