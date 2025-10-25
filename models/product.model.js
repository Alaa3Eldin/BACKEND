const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    images: {
        type: [String],
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    discountPercentage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    finalPrice: {
        type: Number,
        default: 0
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    brand: {
        type: String
    },
    stock: {
        type: Number,
        required: true,
        min: 0
    },
    ratingsAverage: {
        type: Number,
        default: 0,
        min: [0, 'Rating must be above 0.0'],
        max: [5, 'Rating must be below 5.0'],
        set: val => Math.round(val * 10) / 10 
    },
    ratingsCount: {
        type: Number,
        default: 0
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    tags: {
        type: [String],
        default: []
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual field: inStock
productSchema.virtual('inStock').get(function() {
    return this.stock > 0;
});

// Pre-save middleware to generate slug automatically
productSchema.pre('save', function(next) {
    if (!this.slug && this.name) {
        this.slug = slugify(this.name, { lower: true, strict: true });
    }
    // calculate discounted price
    if (this.discountPercentage > 0) {
        this.finalPrice = this.price - (this.price * this.discountPercentage / 100);
    } else {
        this.finalPrice = this.price;
    }
    next();
});

// Pre-update middleware for price recalculation
productSchema.pre('findOneAndUpdate', function(next) {
    const update = this.getUpdate();
    if (update.price || update.discountPercentage) {
        const price = update.price ?? this.price;
        const discount = update.discountPercentage ?? this.discountPercentage;
        update.finalPrice = price - (price * (discount / 100));
    }
    next();
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
