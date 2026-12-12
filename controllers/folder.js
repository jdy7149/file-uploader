const { prisma } = require('../lib/prisma.js');
const { matchedData } = require('express-validator');
const {
  validateFolderParams,
  validateFolderForm,
} = require('../middlewares/validators.js');
const { loadFolder } = require('../middlewares/folder.js');

// Read
const folderGet = [
  validateFolderParams,
  loadFolder,
  async (req, res) => {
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
  },
];

// Create
const createFolderGet = [
  validateFolderParams,
  loadFolder,
  (req, res) => {
    const folderId = req.folder?.id ?? null;

    res.render('folderForm', {
      title: 'Create new folder',
      name: '',
      cancelUrl: folderId ? `/folder/${folderId}` : '/',
    });
  },
];

const createFolderPost = [
  validateFolderForm,
  loadFolder,
  async (req, res) => {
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
  },
];

// Update
const updateFolderGet = [
  validateFolderParams,
  loadFolder,
  (req, res) => {
    res.render('folderForm', {
      title: 'Rename folder',
      name: req.folder.name,
      cancelUrl: `/folder/${req.folder.id}`,
    });
  },
];

const updateFolderPost = [
  validateFolderForm,
  loadFolder,
  async (req, res) => {
    const { name } = matchedData(req);
    const folderId = req.folder.id;

    await prisma.folder.update({
      where: { id: folderId, userId: req.user.id },
      data: { name },
    });

    res.redirect(folderId ? `/folder/${folderId}` : '/');
  },
];

// Delete
const deleteFolderPost = [
  validateFolderParams,
  loadFolder,
  async (req, res) => {
    const { id: folderId, parentId } = req.folder;

    await prisma.folder.delete({
      where: { id: folderId, userId: req.user.id },
    });

    res.redirect(parentId ? `/folder/${parentId}` : '/');
  },
];

module.exports = {
  folderGet,
  createFolderGet,
  createFolderPost,
  updateFolderGet,
  updateFolderPost,
  deleteFolderPost,
};
