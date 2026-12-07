const { Router } = require('express');
const signupController = require('../controllers/signup');

const router = Router();

router.get('/', signupController.signupGet);
router.post('/', signupController.signupPost);

module.exports = router;
