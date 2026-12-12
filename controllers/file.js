const { prisma } = require('../lib/prisma.js');
const { uploadsBucket } = require('../lib/supabase');

function fileDetailGet(req, res) {
  res.render('fileDetail', { file: req.file });
}

async function downloadFileGet(req, res) {
  const { path, filename } = req.file;

  const { data, error } = await uploadsBucket.createSignedUrl(path, 60);

  if (error) {
    throw error;
  }

  const downloadUrl = new URL(data.signedUrl);
  downloadUrl.searchParams.set('download', filename);
  res.set('Cache-Control', 'private, no-store').redirect(downloadUrl.href);
}

async function deleteFilePost(req, res) {
  const { id, userId, path, folderId } = req.file;

  const { error } = await uploadsBucket.remove([path]);

  if (error) {
    throw error;
  }

  await prisma.file.deleteMany({ where: { id, userId } });

  res.redirect(folderId ? `/folder/${folderId}` : '/');
}

module.exports = {
  fileDetailGet,
  downloadFileGet,
  deleteFilePost,
};
