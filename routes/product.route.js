const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const upload = require('../middlewares/upload.middleware');

router.get('/', productController.getFeaturedProducts); // featured only
router.get('/category/:category', productController.getProductsByCategory);

// Admin routes
router.get('/all', authenticate, authorize('admin'), productController.getAllProducts);
router.post('/', authenticate, authorize('admin'), upload.array('images', 5), productController.createProduct);
router.patch('/:id', authenticate, authorize('admin'), upload.array('images', 5), productController.updateProduct);
router.delete('/:id', authenticate, authorize('admin'), productController.deleteProduct);

router.get('/:idOrSlug', productController.getProduct);
router.patch('/:id/featured', authenticate, authorize('admin'), productController.toggleFeatured);

module.exports = router;