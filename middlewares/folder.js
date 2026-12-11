const { matchedData } = require('express-validator');
const { prisma } = require('../lib/prisma.js');
const HttpError = require('../errors/HttpError.js');

const loadFolder = async (req, res, next) => {
  const { folderId = null } = matchedData(req);

  if (folderId === null) {
    return next();
  }

  const folder = await prisma.folder.findUnique({
    where: {
      id: folderId,
      userId: req.user.id,
    },
  });

  if (!folder) {
    throw new HttpError(404, 'Folder not found.');
  }

  req.folder = folder;
  next();
};

module.exports = {
  loadFolder,
};
