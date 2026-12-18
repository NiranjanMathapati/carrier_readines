const { Schema, model } = require('mongoose');

// Weekly hours of an interviewer. days: 1 = Monday ... 6 = Saturday
const availabilitySchema = new Schema(
  {
    officer: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    days: [{ type: Number, min: 1, max: 6 }],
    times: [String],
    leaveDates: [String], // YYYY-MM-DD
  },
  { timestamps: true }
);

module.exports = model('Availability', availabilitySchema);
