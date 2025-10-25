const mongoose = require('mongoose');
const Product = require('./product.model'); // make sure this path matches your setup

const cartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    priceAtAddTime: {
        type: Number,
        required: true
    },
    currentPrice: {
        type: Number
    },
    hasPriceChanged: {
        type: Boolean,
        default: false
    }
}, { _id: false });

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    items: [cartItemSchema],
    totalPrice: {
        type: Number,
        default: 0
    },
    lastCheckedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});


cartSchema.methods.checkPriceChanges = async function () {
    let priceChanged = false;

    for (const item of this.items) {
        const product = await Product.findById(item.product);
        if (product) {
            item.currentPrice = product.finalPrice;
            if (item.priceAtAddTime !== product.finalPrice) {
                item.hasPriceChanged = true;
                priceChanged = true;
            } else {
                item.hasPriceChanged = false;
            }
        }
    }

    this.lastCheckedAt = new Date();
    await this.save();
    return priceChanged;
};


cartSchema.methods.calculateTotalPrice = function () {
    this.totalPrice = this.items.reduce((sum, item) => {
        const price = item.currentPrice || item.priceAtAddTime;
        return sum + price * item.quantity;
    }, 0);
    return this.totalPrice;
};


cartSchema.methods.confirmUpdatedPrices = async function () {
    for (const item of this.items) {
        if (item.hasPriceChanged && item.currentPrice) {
            item.priceAtAddTime = item.currentPrice;
            item.hasPriceChanged = false;
        }
    }
    this.calculateTotalPrice();
    await this.save();
};


cartSchema.pre('save', function (next) {
    this.calculateTotalPrice();
    next();
});


const Cart = mongoose.model('Cart', cartSchema);
module.exports = Cart;
