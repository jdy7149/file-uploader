const { Router } = require('express');
const uploadController = require('../controllers/upload');
const folderController = require('../controllers/folder');
const { logoutPost } = require('../controllers/login');
const { requireAuth } = require('../middlewares/auth');

const router = Router();

// Read content of folder
router.get('/', requireAuth, folderController.folderGet);

// Create folder
router.get('/create-folder', requireAuth, folderController.createFolderGet);
router.post('/create-folder', requireAuth, folderController.createFolderPost);

// Upload files
router.get('/upload', requireAuth, uploadController.uploadGet);
router.post('/upload', requireAuth, uploadController.uploadPost);

// Logout
router.post('/logout', logoutPost);

module.exports = router;
