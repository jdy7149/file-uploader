const { Prisma } = require('../generated/prisma');
const { StorageApiError } = require('@supabase/supabase-js');
const multer = require('multer');
const HttpError = require('../errors/HttpError');

function normalizeDbError(err) {
  switch (err.code) {
    case 'P2002':
      return new HttpError(409, 'Duplicate value.');

    case 'P2003':
      return new HttpError(409, 'Related records conflict.');

    case 'P2025':
      return new HttpError(404, 'Resource not found.');

    default:
      return err;
  }
}

function normalizeMulterError(err) {
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return new HttpError(413, 'File size must not exceed 10 MiB.');

    case 'LIMIT_FILE_COUNT':
      return new HttpError(400, 'You can upload up to 4 files.');

    case 'LIMIT_UNEXPECTED_FILE':
      return new HttpError(400, 'Unexpected file field or too many files.');

    case 'LIMIT_FIELD_VALUE':
      return new HttpError(400, 'Form field value is too large.');

    case 'LIMIT_FIELD_COUNT':
      return new HttpError(400, 'Too many form fields.');

    case 'LIMIT_FIELD_KEY':
      return new HttpError(400, 'Form field name is too long.');

    case 'LIMIT_PART_COUNT':
      return new HttpError(400, 'Too many form parts.');

    default:
      return new HttpError(400, 'Invalid file upload.');
  }
}

function normalizeStorageError(err) {
  const code = err.code ?? err.statusCode;
  const status = Number(err.statusCode) || Number(err.status);

  switch (code) {
    case 'NoSuchKey':
    case 'not_found':
      return new HttpError(404, 'Uploaded file is missing.');

    case 'EntityTooLarge':
      return new HttpError(413, 'File exceeds the storage size limit.');

    case 'InvalidMimeType':
      return new HttpError(415, 'This file type is not supported.');

    case 'ResourceAlreadyExists':
    case 'KeyAlreadyExists':
    case 'already_exists':
      return new HttpError(409, 'A file already exists at this storage path.');

    case 'NoSuchBucket':
    case 'TenantNotFound':
    case 'AccessDenied':
    case 'InvalidJWT':
      console.error('Supabase Storage configuration or access error:', err);
      return new HttpError(502, 'File storage request failed.');
  }

  // Fall back to HTTP status codes.
  switch (status) {
    case 404:
      return new HttpError(404, 'Storage resource not found.');

    case 413:
      return new HttpError(413, 'File exceeds the storage size limit.');

    case 415:
      return new HttpError(415, 'This file type is not supported.');

    case 409:
      return new HttpError(409, 'Storage resource already exists.');

    default:
      console.error('Supabase Storage request failed:', err);
      return new HttpError(502, 'File storage request failed.');
  }
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    err = normalizeDbError(err);
  } else if (err instanceof multer.MulterError) {
    err = normalizeMulterError(err);
  } else if (err instanceof StorageApiError) {
    err = normalizeStorageError(err);
  }

  if (err instanceof HttpError) {
    return res.status(err.status).send(err.message);
  }

  console.error(err);

  return res.status(500).send('Internal Server Error.');
}

module.exports = errorHandler;
