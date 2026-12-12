const { prisma } = require('../lib/prisma.js');
const { Prisma } = require('../generated/prisma');
const { matchedData } = require('express-validator');
const HttpError = require('../errors/HttpError');

// Read
async function folderGet(req, res) {
  const userId = req.user.id;
  const {
    name: folderName = null,
    id: folderId = null,
    parentId = null,
  } = req.folder ?? {};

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
    folderName,
    parentId,
    folders,
    files,
  });
}

// Create
function createFolderGet(req, res) {
  const folderId = req.folder?.id ?? null;

  res.render('folderForm', {
    title: 'Create new folder',
    name: '',
    cancelUrl: folderId ? `/folder/${folderId}` : '/',
  });
}

async function createFolderPost(req, res) {
  const { name } = matchedData(req);
  const folderId = req.folder?.id ?? null;

  await prisma.folder.create({
    data: {
      name,
      userId: req.user.id,
      parentId: folderId,
    },
  });

  res.redirect(folderId ? `/folder/${folderId}` : '/');
}

// Update
function updateFolderGet(req, res) {
  res.render('folderForm', {
    title: 'Rename folder',
    name: req.folder.name,
    cancelUrl: `/folder/${req.folder.id}`,
  });
}

async function updateFolderPost(req, res) {
  const { name } = matchedData(req);
  const folderId = req.folder.id;

  await prisma.folder.update({
    where: { id: folderId, userId: req.user.id },
    data: { name },
  });

  res.redirect(`/folder/${folderId}`);
}

// Delete
async function deleteFolderPost(req, res) {
  const { id: folderId, parentId } = req.folder;

  try {
    await prisma.folder.delete({
      where: { id: folderId, userId: req.user.id },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      throw new HttpError(409, 'Only empty folders can be deleted.');
    }

    throw error;
  }

  res.redirect(parentId ? `/folder/${parentId}` : '/');
}

module.exports = {
  folderGet,
  createFolderGet,
  createFolderPost,
  updateFolderGet,
  updateFolderPost,
  deleteFolderPost,
};
