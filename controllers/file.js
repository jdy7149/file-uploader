const fs = require('node:fs/promises');
const { prisma } = require('../lib/prisma.js');
const HttpError = require('../errors/HttpError');

function fileDetailGet(req, res) {
  res.render('fileDetail', { file: req.file });
}

function downloadFileGet(req, res, next) {
  const { path, filename } = req.file;

  res.download(
    path,
    filename,
    {
      headers: {
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    },
    (error) => {
      if (error?.code === 'ENOENT' && !res.headersSent) {
        return next(new HttpError(404, 'Uploaded file is missing.'));
      }

      if (error) {
        next(error);
      }
    },
  );
}

async function deleteFilePost(req, res) {
  const { id, userId, path, folderId } = req.file;

  await fs.rm(path, { force: true });
  await prisma.file.deleteMany({ where: { id, userId } });

  res.redirect(folderId ? `/folder/${folderId}` : '/');
}

module.exports = {
  fileDetailGet,
  downloadFileGet,
  deleteFilePost,
};
