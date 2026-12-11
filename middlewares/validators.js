const { body, param, validationResult } = require('express-validator');
const { prisma } = require('../lib/prisma.js');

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

function checkValidation(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).send(errors.array());
  }

  next();
}

const validateFolderId = param('folderId')
  .optional()
  .isInt({ min: 1, max: 2147483647 })
  .withMessage('Invalid folder ID.')
  .bail()
  .toInt()
  .custom(async (value, { req }) => {
    const folder = await prisma.folder.findUnique({
      where: {
        id: value,
        userId: req.user.id,
      },
    });

    if (!folder) {
      throw new Error('Folder not found.');
    }

    req.folder = folder;
  });

const validateFolderName = body('name')
  .isString()
  .withMessage('Folder name must be a string.')
  .bail()
  .trim()
  .notEmpty()
  .withMessage('Folder name is required.')
  .bail()
  .isLength({ max: 100 })
  .withMessage('Folder name must not exceed 100 characters.');

const validateFolder = [validateFolderId, checkValidation];

const validateCreateFolder = [
  validateFolderId,
  validateFolderName,
  checkValidation,
];

module.exports = {
  validateSignup,
  validateFolder,
  validateCreateFolder,
};
