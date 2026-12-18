const { Schema, model } = require('mongoose');

// Only details are stored here. The file itself is kept in backend/uploads.
const resumeSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    originalName: { type: String, required: true },
    storedName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
    analysis: {
      readable: Boolean,
      skills: [String],
      education: [String],
      projects: [String],
      experience: [String],
    },
  },
  { timestamps: true }
);

module.exports = model('Resume', resumeSchema);
