const { Schema, model } = require('mongoose');

const jobRoleSchema = new Schema(
  {
    title: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    group: { type: String, default: 'Software Development' },
    technicalSkills: [String],
    languages: [String],
    tools: [String],
    roadmap: [String],
    projects: [String],
    competencies: [String],
    softSkills: [String],
    preparationTopics: [String],
    sampleQuestions: [String],
  },
  { timestamps: true }
);

module.exports = model('JobRole', jobRoleSchema);
