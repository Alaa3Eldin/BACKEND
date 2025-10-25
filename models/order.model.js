const mongoose = require('mongoose');
const Product = require('./product.model');
const User = require('./user.model'); 

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    priceAtOrderTime: { type: Number, required: true },
}, { _id: false });

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    items: [orderItemSchema],

    shippingAddress: {
        type: {
            label: String,
            street: String,
            city: String,
            country: String,
            postalCode: String,
        },
        required: true,
    },

    totalPrice: {
        type: Number,
        required: true,
        min: 0,
    },

    status: {
        type: String,
        enum: [
            'pending',           
            'prepared',          
            'shipped',           
            'received',           
            'rejected',          
            'canceled_by_user',  
            'canceled_by_admin'  
        ],
        default: 'pending',
    },

    statusHistory: [{
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: String, 
    }],

    paymentMethod: {
        type: String,
        enum: ['cash_on_delivery'],
        default: 'cash_on_delivery',
    },
    isPaid: {
        type: Boolean,
        default: false,
    },
    paidAt: {
        type: Date,
    },

    shippedAt: Date,
    deliveredAt: Date,

}, { timestamps: true });


orderSchema.pre('save', function (next) {
    if (this.isModified('status')) {
        const changedBy = this._changedBy || 'system';
        this.statusHistory.push({ status: this.status, changedBy });

        if (this.status === 'shipped') this.shippedAt = new Date();
        if (this.status === 'received') {
            this.deliveredAt = new Date();
            this.isPaid = true;         
            this.paidAt = new Date();
        }
    }
    next();
});


orderSchema.methods.updateStatus = async function (newStatus, changedBy = 'system') {
    const blocked = ['received', 'rejected', 'canceled_by_user', 'canceled_by_admin'];
    if (blocked.includes(this.status) && changedBy === 'user') {
        throw new Error('User cannot modify the order after it has been finalized.');
    }

    this._changedBy = changedBy;
    this.status = newStatus;
    await this.save();
};


orderSchema.methods.cancelOrder = async function (byAdmin = false) {
    if (['shipped', 'received', 'rejected'].includes(this.status)) {
        throw new Error('Cannot cancel this order after shipping.');
    }

    this._changedBy = byAdmin ? 'admin' : 'user';
    this.status = byAdmin ? 'canceled_by_admin' : 'canceled_by_user';
    await this.save();
};


orderSchema.methods.updateOrderDetails = async function (updates) {
    if (['shipped', 'received', 'rejected'].includes(this.status)) {
        throw new Error('Cannot update order after shipping.');
    }

    if (updates.shippingAddress) {
        this.shippingAddress = { ...this.shippingAddress, ...updates.shippingAddress };
    }

    if (updates.items) {
        this.items = updates.items;
        this.totalPrice = this.items.reduce(
            (sum, item) => sum + item.priceAtOrderTime * item.quantity,
            0
        );
    }

    await this.save();
};

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
