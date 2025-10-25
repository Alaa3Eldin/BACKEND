const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        name: {
            type: String,
            required: [true, 'Name is required'], 
        },
        message: {
            type: String,
            required: [true, 'Message is required'],
            trim: true,
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
            default: 5,
        },
        isFeatured: {
            type: Boolean,
            default: false, 
        },
        isApproved: {
            type: Boolean,
            default: false, 
        },
    },
    { timestamps: true }
);

const Testimonial = mongoose.model('Testimonial', testimonialSchema);
module.exports = Testimonial;
