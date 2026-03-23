// Validation Middleware
// Utility for validating request bodies using express-validator.

const { validationResult } = require('express-validator');

/**
 * Runs after express-validator checks. If there are validation errors,
 * returns a 400 response with the list of errors. Otherwise calls next().
 */
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};
