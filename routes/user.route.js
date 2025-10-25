const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.put('/profile', authenticate, userController.updateProfile);
router.post('/addresses', authenticate, userController.addAddress);
router.put('/addresses/:addressId', authenticate, userController.updateAddress);
router.delete('/addresses/:addressId', authenticate, userController.deleteAddress);
router.delete('/delete-account', authenticate, userController.deleteAccount);

router.patch('/admin/toggle-active/:userId', authenticate, authorize('admin'), userController.toggleActiveStatus);
router.get('/admin/all', authenticate, authorize('admin'), userController.getAllUsers);

module.exports = router;
