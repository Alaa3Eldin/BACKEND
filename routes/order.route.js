const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

// User Routes
router.use(authenticate);

router.post('/', orderController.createOrder);
router.get('/', orderController.getUserOrders);
router.get('/:id', orderController.getOrderById);
router.patch('/:id/cancel', orderController.cancelOrderByUser);

// Admin Routes
router.get('/admin/all', authorize('admin'), orderController.getAllOrders);
router.patch('/admin/:id/status', authorize('admin'), orderController.updateOrderStatus);
router.patch('/admin/:id/cancel', authorize('admin'), orderController.cancelOrderByAdmin);

module.exports = router;
