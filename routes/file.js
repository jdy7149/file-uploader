const { Router } = require('express');
const fileController = require('../controllers/file');
const { requireAuth } = require('../middlewares/auth');
const { loadFile } = require('../middlewares/file');
const { validateFileParams } = require('../middlewares/validators');

const router = Router();

// Check ownership and attach req.file before running any file action.
router.use('/:fileId', requireAuth, validateFileParams, loadFile);
router.get('/:fileId', fileController.fileDetailGet);
router.get('/:fileId/download', fileController.downloadFileGet);
router.post('/:fileId/delete-file', fileController.deleteFilePost);

module.exports = router;
