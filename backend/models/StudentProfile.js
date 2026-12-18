const { Schema, model } = require('mongoose');

const profileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    usn: { type: String, required: true, unique: true, uppercase: true, trim: true },
    branch: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    phone: { type: String, required: true, match: /^\d{10}$/ },
    college: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 500 },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    targetRole: { type: Schema.Types.ObjectId, ref: 'JobRole', default: null },
    // Self-assessment: rating 0-5 for each skill
    skills: [{ _id: false, name: { type: String, required: true }, rating: { type: Number, min: 0, max: 5 } }],
  },
  { timestamps: true }
);

module.exports = model('StudentProfile', profileSchema);
