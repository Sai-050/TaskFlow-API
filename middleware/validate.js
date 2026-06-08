/**
 * middleware/validate.js – Request Validation Middleware
 * ========================================================
 * Wraps express-validator's validationResult to automatically
 * return a 422 response when the request body fails validation.
 *
 * Usage:
 *   router.post('/register', registerRules, validate, registerController)
 */

const { validationResult } = require('express-validator');

/**
 * validate – Run after express-validator rule chains.
 * Returns 422 with field-level error messages on failure.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Format errors as an array of { field, message } objects
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
    });
  }

  next();
};

module.exports = validate;
