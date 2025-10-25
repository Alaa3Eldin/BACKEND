const Order = require('../models/order.model');
const Cart = require('../models/cart.model');
const User = require('../models/user.model');
const AppError = require('../utils/error.util');
const catchAsync = require('../utils/catch-async.util');


exports.createOrder = catchAsync(async (req, res, next) => {
    const { addressLabel } = req.body;

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
        return next(new AppError('Your cart is empty.', 400));
    }

    const user = await User.findById(req.user._id);
    const selectedAddress = user.addresses.find(addr => addr.label === addressLabel);
    if (!selectedAddress) {
        return next(new AppError('Selected address not found.', 404));
    }

    const items = cart.items.map(item => ({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        priceAtOrderTime: item.currentPrice || item.priceAtAddTime
    }));

    const totalPrice = items.reduce((sum, i) => sum + i.priceAtOrderTime * i.quantity, 0);

    const order = await Order.create({
        user: req.user._id,
        items,
        shippingAddress: selectedAddress,
        totalPrice,
        paymentMethod: 'cash_on_delivery',
        statusHistory: [{ status: 'pending', changedBy: 'user' }]
    });

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.status(201).json({
        message: 'Order placed successfully',
        order
    });
});


exports.getUserOrders = catchAsync(async (req, res, next) => {
    const orders = await Order.find({ user: req.user._id })
        .populate('items.product')
        .sort({ createdAt: -1 });

    res.status(200).json({ orders });
});


exports.getOrderById = catchAsync(async (req, res, next) => {
    const order = await Order.findById(req.params.id)
        .populate('items.product')
        .populate('user', 'name email');

    if (!order) return next(new AppError('Order not found.', 404));

    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
        return next(new AppError('Unauthorized access.', 403));
    }

    res.status(200).json({ order });
});


exports.cancelOrderByUser = catchAsync(async (req, res, next) => {
    const order = await Order.findById(req.params.id);
    if (!order) return next(new AppError('Order not found.', 404));

    if (order.user.toString() !== req.user._id.toString()) {
        return next(new AppError('Unauthorized action.', 403));
    }

    await order.cancelOrder(false);

    res.status(200).json({
        message: 'Order canceled successfully.',
        order
    });
});


exports.getAllOrders = catchAsync(async (req, res, next) => {
    const orders = await Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 });

    res.status(200).json({ orders });
});


exports.updateOrderStatus = catchAsync(async (req, res, next) => {
    const { newStatus } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) return next(new AppError('Order not found.', 404));

    await order.updateStatus(newStatus, 'admin');

    res.status(200).json({
        message: `Order status updated to ${newStatus}`,
        order
    });
});


exports.cancelOrderByAdmin = catchAsync(async (req, res, next) => {
    const order = await Order.findById(req.params.id);
    if (!order) return next(new AppError('Order not found.', 404));

    await order.cancelOrder(true);

    res.status(200).json({
        message: 'Order canceled by admin.',
        order
    });
});
