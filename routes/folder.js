const { Router } = require('express');
const uploadController = require('../controllers/upload');
const folderController = require('../controllers/folder');
const { requireAuth } = require('../middlewares/auth');

const router = new Router();

router.get('/:folderId', requireAuth, folderController.folderGet);
router.post(
  '/:folderId/create-folder',
  requireAuth,
  folderController.createFolderPost,
);
router.get('/:folderId/upload', requireAuth, uploadController.uploadGet);
router.post('/:folderId/upload', requireAuth, uploadController.uploadPost);

module.exports = router;
