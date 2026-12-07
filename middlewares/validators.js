const { body } = require('express-validator');

const validateSignup = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required.')
    .bail()
    .isLength({ min: 4, max: 24 })
    .withMessage('Username must be 4 to 24 characters long.')
    .bail()
    .isAlphanumeric()
    .withMessage('Username may contain only letters and numbers.'),
  validateName('firstName', 'First name'),
  validateName('lastName', 'Last name'),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .bail()
    .isString()
    .withMessage('Enter a single password.')
    .bail()
    .isByteLength({ max: 72 })
    .withMessage('Password must be at most 72 UTF-8 bytes.')
    .bail()
    .custom((value) => [...value].length >= 8)
    .withMessage('Password must be at least 8 characters long.')
    .hide(),
  body('passwordConfirmation')
    .notEmpty()
    .withMessage('Confirm your password.')
    .bail()
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords must match.')
    .hide(),
];

module.exports = { validateSignup };
