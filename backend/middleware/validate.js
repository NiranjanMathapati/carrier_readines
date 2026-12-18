const { validationResult } = require('express-validator');

// Runs express-validator rules and returns the first error message
module.exports = (rules) => [
  ...rules,
  (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
      return res.status(400).json({ message: result.array()[0].msg, errors: result.array().map((e) => ({ field: e.path, message: e.msg })) });
    }
    next();
  },
];
