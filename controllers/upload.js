const fs = require('node:fs/promises');
const multer = require('multer');
const { prisma } = require('../lib/prisma.js');
const { validateFolderParams } = require('../middlewares/validators.js');
const { loadFolder } = require('../middlewares/folder.js');

const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 12,
  },
});

const uploadGet = [
  validateFolderParams,
  loadFolder,
  (req, res) => {
    res.render('upload', { folderId: req.folder?.id ?? null });
  },
];

const uploadPost = [
  validateFolderParams,
  loadFolder,
  upload.array('file', 12),
  async (req, res, next) => {
    const folderId = req.folder?.id ?? null;

    if (!req.files || req.files.length === 0) {
      return res.status(400).render('upload', {
        folderId: folderId,
        errors: [{ msg: 'Please select at least one file.' }],
      });
    }

    const files = req.files.map((file) => ({
      filename: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype,
      userId: req.user.id,
      folderId: folderId,
    }));

    try {
      await prisma.file.createMany({
        data: files,
      });
    } catch (error) {
      await Promise.allSettled(req.files.map((file) => fs.unlink(file.path)));

      return next(error);
    }

    return res.redirect(folderId ? `/folder/${folderId}` : '/');
  },
];

module.exports = {
  uploadGet,
  uploadPost,
};
