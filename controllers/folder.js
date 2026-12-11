const { prisma } = require('../lib/prisma.js');
const { matchedData } = require('express-validator');
const { validateFolder } = require('../middlewares/validators.js');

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

module.exports = {
  folderGet,
};
