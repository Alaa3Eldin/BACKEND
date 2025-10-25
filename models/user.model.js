const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
    label: { type: String, enum: ["Home", "Work", "Other"], default: "Home" },
    street: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, required: true },
    postalCode: { type: String },
    isDefault: { type: Boolean, default: false }
}, { _id: true }); 

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    addresses: {
        type: [addressSchema],
        validate: {
            validator: function (addresses) {
                const defaultCount = addresses.filter(addr => addr.isDefault).length;
                return defaultCount <= 1;
            },
            message: 'Only one address can be set as default.'
        },
        default: []
    },
    phone: {
        type: String,
        required: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

userSchema.pre('save', function (next) {
    if (this.addresses.length > 0) {
        const hasDefault = this.addresses.some(addr => addr.isDefault);
        if (!hasDefault) {
            this.addresses[0].isDefault = true;
        }
    }
    next();
});

userSchema.methods.setDefaultAddress = function (index) {
    this.addresses.forEach((addr, i) => {
        addr.isDefault = i === index;
    });
    return this.save();
};

module.exports = mongoose.model('User', userSchema);
