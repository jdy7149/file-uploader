const { Router } = require('express');
const loginController = require('../controllers/login');

const router = Router();

router.get('/', loginController.loginGet);
router.post('/', loginController.loginPost);

module.exports = router;
