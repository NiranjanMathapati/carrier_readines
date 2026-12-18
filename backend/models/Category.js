const { Schema, model } = require('mongoose');

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    // 'question' groups the question bank, 'interview' is a type of mock interview
    kind: { type: String, enum: ['question', 'interview'], default: 'question' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

categorySchema.index({ name: 1, kind: 1 }, { unique: true });

module.exports = model('Category', categorySchema);
