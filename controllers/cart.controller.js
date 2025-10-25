const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const AppError = require('../utils/error.util');
const catchAsync = require('../utils/catch-async.util');

exports.getUserCart = catchAsync(async (req, res, next) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart) {
        return res.status(200).json({ message: 'Cart is empty', cart: null });
    }
    await cart.checkPriceChanges();
    cart.calculateTotalPrice();
    res.status(200).json({ cart });
});

exports.addToCart = catchAsync(async (req, res, next) => {
    const { productId, quantity } = req.body;
    if (!productId || !quantity) {
        return next(new AppError('Product ID and quantity are required', 400));
    }

    const product = await Product.findById(productId);
    if (!product) return next(new AppError('Product not found', 404));

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
        cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingItem = cart.items.find(item => item.product.toString() === productId);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.items.push({
            product: product._id,
            quantity,
            priceAtAddTime: product.finalPrice,
            currentPrice: product.finalPrice
        });
    }

    cart.calculateTotalPrice();
    await cart.save();

    res.status(200).json({
        message: 'Product added to cart successfully',
        cart
    });
});

exports.updateItemQuantity = catchAsync(async (req, res, next) => {
    const { productId, quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new AppError('Cart not found', 404));

    const item = cart.items.find(i => i.product.toString() === productId);
    if (!item) return next(new AppError('Product not found in cart', 404));

    if (quantity <= 0) {
        cart.items = cart.items.filter(i => i.product.toString() !== productId);
    } else {
        item.quantity = quantity;
    }

    cart.calculateTotalPrice();
    await cart.save();

    res.status(200).json({message: 'Cart updated successfully',cart});
});

exports.removeItem = catchAsync(async (req, res, next) => {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new AppError('Cart not found', 404));

    cart.items = cart.items.filter(i => i.product.toString() !== productId);
    cart.calculateTotalPrice();
    await cart.save();

    res.status(200).json({
        message: 'Item removed successfully',
        cart
    });
});

exports.clearCart = catchAsync(async (req, res, next) => {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new AppError('Cart not found', 404));

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.status(200).json({
        message: 'Cart cleared successfully',
        cart
    });
});

exports.checkPriceChanges = catchAsync(async (req, res, next) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart) return next(new AppError('Cart not found', 404));

    const changed = await cart.checkPriceChanges();
    res.status(200).json({
        message: changed ? 'Some prices have changed' : 'No price changes detected',
        cart
    });
});

exports.confirmUpdatedPrices = catchAsync(async (req, res, next) => {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new AppError('Cart not found', 404));

    await cart.confirmUpdatedPrices();
    res.status(200).json({
        message: 'Prices confirmed successfully',
        cart
    });
});
