const { Router } = require('express');
const uploadController = require('../controllers/upload');
const folderController = require('../controllers/folder');
const { requireAuth } = require('../middlewares/auth');
const { validateFolder } = require('../middlewares/validators');

const router = new Router();

router.get(
  '/:folderId',
  requireAuth,
  validateFolder,
  folderController.folderGet,
);
router.get(
  '/:folderId/upload',
  requireAuth,
  validateFolder,
  uploadController.uploadGet,
);
router.post(
  '/:folderId/upload',
  requireAuth,
  validateFolder,
  uploadController.uploadPost,
);

module.exports = router;
