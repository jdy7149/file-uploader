const fs = require('node:fs/promises');
const multer = require('multer');
const { prisma } = require('../lib/prisma.js');

const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 12,
  },
});

function uploadGet(req, res) {
  res.render('upload', { folderId: req.params.folderId ?? null });
}

const uploadPost = [
  upload.array('file', 12),
  async (req, res, next) => {
    const { folderId } = req.params;

    if (!req.files || req.files.length === 0) {
      return res.status(400).render('upload', {
        folderId: folderId ?? null,
        errors: [{ msg: 'Please select at least one file.' }],
      });
    }

    const files = req.files.map((file) => ({
      filename: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype,
      userId: req.user.id,
      folderId: folderId === undefined ? null : Number(folderId),
    }));

    try {
      await prisma.file.createMany({
        data: files,
      });
    } catch (error) {
      await Promise.allSettled(req.files.map((file) => fs.unlink(file.path)));

      return next(error);
    }

    return res.redirect('/');
  },
];

module.exports = {
  uploadGet,
  uploadPost,
};
