const { randomUUID } = require('node:crypto');
const multer = require('multer');
const { prisma } = require('../lib/prisma.js');
const { uploadsBucket } = require('../lib/supabase');

const MAX_UPLOAD_FILES = 4;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: MAX_UPLOAD_FILES,
  },
});

async function cleanupUploadedFiles(files) {
  if (files.length === 0) return;

  try {
    const { error } = await uploadsBucket.remove(
      files.map((file) => file.path),
    );

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('Could not clean up uploaded files:', error);
  }
}

function uploadGet(req, res) {
  res.render('upload', { folderId: req.folder?.id ?? null });
}

const uploadPost = [
  upload.array('file', MAX_UPLOAD_FILES),
  async (req, res) => {
    const folderId = req.folder?.id ?? null;

    if (!req.files || req.files.length === 0) {
      return res.status(400).render('upload', {
        folderId: folderId,
        errors: [{ msg: 'Please select at least one file.' }],
      });
    }

    const userId = req.user.id;
    const files = [];

    try {
      for (const file of req.files) {
        const path = `${userId}/${randomUUID()}`;
        const { error } = await uploadsBucket.upload(path, file.buffer, {
          cacheControl: '0',
          contentType: file.mimetype,
        });

        if (error) {
          throw error;
        }

        files.push({
          filename: file.originalname,
          path,
          size: file.size,
          mimeType: file.mimetype,
          userId,
          folderId,
        });
      }

      await prisma.file.createMany({ data: files });
    } catch (error) {
      await cleanupUploadedFiles(files);
      throw error;
    }

    return res.redirect(folderId ? `/folder/${folderId}` : '/');
  },
];

module.exports = {
  uploadGet,
  uploadPost,
};
