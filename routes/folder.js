const { Router } = require('express');
const uploadController = require('../controllers/upload');
const folderController = require('../controllers/folder');
const { requireAuth } = require('../middlewares/auth');

const router = new Router();

// Read content of folder
router.get('/:folderId', requireAuth, folderController.folderGet);

// Create folder
router.get(
  '/:folderId/create-folder',
  requireAuth,
  folderController.createFolderGet,
);
router.post(
  '/:folderId/create-folder',
  requireAuth,
  folderController.createFolderPost,
);

// Update folder
router.get(
  '/:folderId/update-folder',
  requireAuth,
  folderController.updateFolderGet,
);
router.post(
  '/:folderId/update-folder',
  requireAuth,
  folderController.updateFolderPost,
);

// Delete folder
router.post(':folderId/delete-folder', folderController.deleteFolderPost);

// Upload files
router.get('/:folderId/upload', requireAuth, uploadController.uploadGet);
router.post('/:folderId/upload', requireAuth, uploadController.uploadPost);

module.exports = router;
