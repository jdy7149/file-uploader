const { matchedData } = require('express-validator');
const { prisma } = require('../lib/prisma.js');
const HttpError = require('../errors/HttpError');

async function loadFile(req, res, next) {
  const { fileId } = matchedData(req);
  const file = await prisma.file.findUnique({
    where: { id: fileId, userId: req.user.id },
  });

  if (!file) {
    throw new HttpError(404, 'File not found.');
  }

  req.file = file;
  next();
}

module.exports = { loadFile };
