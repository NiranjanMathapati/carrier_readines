const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ApiError } = require('../utils/helpers');

// Outside any public folder: files can only be read through the authenticated API
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'resumes');
const TYPES = { '.pdf': 'application/pdf', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => fs.mkdir(UPLOAD_DIR, { recursive: true }, (err) => cb(err, UPLOAD_DIR)),
    // A random name, so the student's file name is never used as a path
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (TYPES[path.extname(file.originalname).toLowerCase()]) cb(null, true);
    else cb(new ApiError(400, 'Only PDF and DOCX files are allowed'));
  },
}).single('resume');

module.exports = { upload, UPLOAD_DIR, TYPES };
