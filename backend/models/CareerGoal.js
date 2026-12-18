const { Schema, model } = require('mongoose');

const PRIORITIES = ['Low', 'Medium', 'High'];
const item = (field) => [{ [field]: { type: String, required: true, trim: true }, done: { type: Boolean, default: false } }];

const goalSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 500 },
    jobRole: { type: Schema.Types.ObjectId, ref: 'JobRole', default: null },
    targetDate: { type: Date, default: null },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    skills: item('name'),
    milestones: item('text'),
    progress: { type: Number, min: 0, max: 100, default: 0 },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// With skills or milestones, progress is calculated from them. Otherwise the student sets it.
goalSchema.methods.recalculate = function () {
  const items = [...this.skills, ...this.milestones];
  if (this.completed) this.progress = 100;
  else if (items.length) this.progress = Math.round((items.filter((i) => i.done).length / items.length) * 100);
};

module.exports = model('CareerGoal', goalSchema);
module.exports.PRIORITIES = PRIORITIES;
