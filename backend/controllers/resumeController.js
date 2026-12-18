const fs = require('fs/promises');
const path = require('path');
const Resume = require('../models/Resume');
const StudentProfile = require('../models/StudentProfile');
const { UPLOAD_DIR, TYPES } = require('../middleware/upload');
const { analyse, has } = require('../utils/resumeAnalyzer');
const { ApiError } = require('../utils/helpers');

const filePath = (name) => path.join(UPLOAD_DIR, path.basename(name));
const removeFile = (name) => fs.rm(filePath(name), { force: true });

// Checks the first bytes so that a renamed file is rejected
async function looksValid(file, ext) {
  const buffer = await fs.readFile(file);
  if (ext === '.pdf') return buffer.subarray(0, 5).toString() === '%PDF-';
  return buffer.subarray(0, 2).toString() === 'PK' && buffer.includes('word/document.xml');
}

// Resume details plus the comparison with the current target role
async function describe(userId) {
  const [resume, profile] = await Promise.all([
    Resume.findOne({ student: userId }).lean(),
    StudentProfile.findOne({ user: userId }).populate('targetRole'),
  ]);
  if (!resume) return { resume: null };
  const { storedName, student, ...info } = resume;
  const role = profile?.targetRole;
  const wanted = role ? [...new Set([...role.technicalSkills, ...role.languages, ...role.tools])] : [];
  const found = resume.analysis.skills.join(', ');
  return { resume: info, targetRole: role?.title || null, matched: wanted.filter((s) => has(found, s)), missing: wanted.filter((s) => !has(found, s)) };
}

exports.get = async (req, res) => res.json(await describe(req.user._id));

exports.save = async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose a resume file to upload');
  const { filename, path: saved, size } = req.file;
  const ext = path.extname(filename);
  if (!(await looksValid(saved, ext))) {
    await removeFile(filename);
    throw new ApiError(400, `This file is not a valid ${ext.slice(1).toUpperCase()} document`);
  }
  const old = await Resume.findOne({ student: req.user._id });
  try {
    await Resume.findOneAndUpdate(
      { student: req.user._id },
      {
        // browsers send UTF-8 names, which arrive as latin1
        originalName: Buffer.from(req.file.originalname, 'latin1').toString('utf8'),
        storedName: filename, mimeType: TYPES[ext], size, uploadedAt: new Date(),
        analysis: await analyse(saved, TYPES[ext]),
      },
      { upsert: true, runValidators: true }
    );
  } catch (err) {
    await removeFile(filename);
    throw err;
  }
  if (old) await removeFile(old.storedName);
  res.status(201).json(await describe(req.user._id));
};

// Only ever looks up the logged-in student's own file
exports.download = async (req, res) => {
  const resume = await Resume.findOne({ student: req.user._id });
  if (!resume) throw new ApiError(404, 'No resume uploaded');
  res.type(resume.mimeType).set('Cache-Control', 'no-store');
  res.attachment(resume.originalName);
  res.sendFile(filePath(resume.storedName));
};

exports.remove = async (req, res) => {
  const resume = await Resume.findOneAndDelete({ student: req.user._id });
  if (!resume) throw new ApiError(404, 'No resume uploaded');
  await removeFile(resume.storedName);
  res.json({ message: 'Resume deleted' });
};

exports.removeFile = removeFile;
