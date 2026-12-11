const { prisma } = require('../lib/prisma.js');
const { matchedData } = require('express-validator');
const {
  validateFolder,
  validateCreateFolder,
} = require('../middlewares/validators.js');

const folderGet = [
  validateFolder,
  async (req, res) => {
    const userId = req.user.id;

    const { folderId = null } = matchedData(req);

    const [folders, files] = await Promise.all([
      prisma.folder.findMany({
        where: { userId: userId, parentId: folderId },
      }),
      prisma.file.findMany({
        where: { userId: userId, folderId: folderId },
      }),
    ]);

    res.render('index', {
      folderId,
      parentId: req.folder?.parentId ?? null,
      folders,
      files,
    });
  },
];

const createFolderPost = [
  validateCreateFolder,
  async (req, res) => {
    const { name, folderId = null } = matchedData(req);

    await prisma.folder.create({
      data: {
        name,
        userId: req.user.id,
        parentId: folderId,
      },
    });

    res.redirect(folderId ? `/folder/${folderId}` : '/');
  },
];

module.exports = {
  folderGet,
  createFolderPost,
};
