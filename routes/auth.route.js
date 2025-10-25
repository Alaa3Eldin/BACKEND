const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.post('/register', authController.register('user'));
router.post('/register/admin', authenticate, authorize('admin'), authController.register('admin'));
router.post('/login', authController.login);
router.get('/me', authenticate, authController.getMe);

module.exports = router;
