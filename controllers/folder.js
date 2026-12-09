const { prisma } = require('../lib/prisma.js');

async function folderGet(req, res) {
  const userId = req.user.id;
  const { folderId: folderParam } = req.params;
  const folderId = folderParam === undefined ? null : Number(folderParam);

  const [folders, files] = await Promise.all([
    prisma.folder.findMany({
      where: { userId: userId, parentId: folderId },
    }),
    prisma.file.findMany({
      where: { userId: userId, folderId: folderId },
    }),
  ]);

  res.render('index', {
    folders,
    files,
  });
}

module.exports = {
  folderGet,
};
