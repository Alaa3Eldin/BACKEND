const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.use(authenticate);

router.get('/', cartController.getUserCart);

router.post('/', cartController.addToCart);

router.patch('/update', cartController.updateItemQuantity);

router.delete('/remove/:productId', cartController.removeItem);

router.delete('/clear', cartController.clearCart);

router.get('/check-prices', cartController.checkPriceChanges);

router.post('/confirm-prices', cartController.confirmUpdatedPrices);

module.exports = router;
