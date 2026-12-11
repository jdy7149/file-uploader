const { Router } = require('express');
const uploadController = require('../controllers/upload');
const folderController = require('../controllers/folder');
const { logoutPost } = require('../controllers/login');
const { requireAuth } = require('../middlewares/auth');

const router = Router();

router.get('/', requireAuth, folderController.folderGet);
router.post('/create-folder', requireAuth, folderController.createFolderPost);
router.get('/upload', requireAuth, uploadController.uploadGet);
router.post('/upload', requireAuth, uploadController.uploadPost);
router.post('/logout', logoutPost);

module.exports = router;
