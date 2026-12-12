const { Router } = require('express');
const uploadController = require('../controllers/upload');
const folderController = require('../controllers/folder');
const { requireAuth } = require('../middlewares/auth');
const { loadFolder } = require('../middlewares/folder');
const {
  validateFolderParams,
  validateFolderForm,
} = require('../middlewares/validators');

const router = Router();

// Check ownership and attach req.folder before handling folder actions or uploads.
router.use('/:folderId', requireAuth, validateFolderParams, loadFolder);
router.get('/:folderId', folderController.folderGet);

router.get('/:folderId/create-folder', folderController.createFolderGet);
router.post(
  '/:folderId/create-folder',
  validateFolderForm,
  folderController.createFolderPost,
);

router.get('/:folderId/update-folder', folderController.updateFolderGet);
router.post(
  '/:folderId/update-folder',
  validateFolderForm,
  folderController.updateFolderPost,
);

router.post('/:folderId/delete-folder', folderController.deleteFolderPost);

router.get('/:folderId/upload', uploadController.uploadGet);
router.post('/:folderId/upload', uploadController.uploadPost);

module.exports = router;
