const { Schema, model } = require('mongoose');
const { STATUSES } = require('../config/constants');

const bookingSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    officer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    jobRole: { type: Schema.Types.ObjectId, ref: 'JobRole', required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    time: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    status: { type: String, enum: STATUSES, default: 'Pending' },
    notes: { type: String, default: '', maxlength: 500 },
    meetingInfo: { type: String, default: '', maxlength: 300 }, // room number or video link
    active: { type: Boolean, default: true }, // false once cancelled, which frees the slot
  },
  { timestamps: true }
);

// The database itself rejects double booking, even if two requests arrive together
const onlyActive = { unique: true, partialFilterExpression: { active: true } };
bookingSchema.index({ officer: 1, date: 1, time: 1 }, onlyActive);
bookingSchema.index({ student: 1, date: 1, time: 1 }, onlyActive);

module.exports = model('InterviewBooking', bookingSchema);
