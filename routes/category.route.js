const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const upload = require('../middlewares/upload.middleware');

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategory);

// Admin routes

router.post('/', authenticate, authorize('admin'), upload.single('image'), categoryController.createCategory);
router.patch('/:id', authenticate, authorize('admin'), upload.single('image'), categoryController.updateCategory);
router.patch('/:id/toggle', authenticate, authorize('admin'), categoryController.toggleCategoryActive);
router.delete('/:id', authenticate, authorize('admin'), categoryController.deleteCategory);

module.exports = router;
