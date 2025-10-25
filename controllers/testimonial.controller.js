const Testimonial = require('../models/testimonial.model');
const AppError = require('../utils/error.util');
const catchAsync = require('../utils/catch-async.util');

exports.createTestimonial = catchAsync(async (req, res, next) => {
    const { message, rating } = req.body;

    if (!message) return next(new AppError('Message is required', 400));

    const testimonial = await Testimonial.create({
        user: req.user._id,
        name: req.user.name,
        message,
        rating,
    });

    res.status(201).json({
        message: 'Your testimonial has been submitted and is awaiting admin approval.',
        testimonial,
    });
});

exports.getApprovedTestimonials = catchAsync(async (req, res, next) => {
    const testimonials = await Testimonial.find({ isApproved: true })
        .populate('user', 'name')
        .sort({ createdAt: -1 });

    res.status(200).json({
        count: testimonials.length,
        testimonials,
    });
});

exports.getFeaturedTestimonials = catchAsync(async (req, res, next) => {
    const testimonials = await Testimonial.find({ isApproved: true, isFeatured: true })
        .populate('user', 'name')
        .sort({ createdAt: -1 });

    res.status(200).json({
        count: testimonials.length,
        testimonials,
    });
});

exports.getAllTestimonials = catchAsync(async (req, res, next) => {
    const testimonials = await Testimonial.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 });

    res.status(200).json({
        count: testimonials.length,
        testimonials,
    });
});

exports.approveTestimonial = catchAsync(async (req, res, next) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) return next(new AppError('Testimonial not found', 404));

    testimonial.isApproved = true;
    await testimonial.save();

    res.status(200).json({
        message: 'Testimonial approved successfully.',
        testimonial,
    });
});

exports.toggleFeatured = catchAsync(async (req, res, next) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) return next(new AppError('Testimonial not found', 404));

    testimonial.isFeatured = !testimonial.isFeatured;
    await testimonial.save();

    res.status(200).json({
        message: `Testimonial is now ${testimonial.isFeatured ? 'featured' : 'unfeatured'}.`,
        testimonial,
    });
});

exports.deleteTestimonial = catchAsync(async (req, res, next) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) return next(new AppError('Testimonial not found', 404));

    await testimonial.deleteOne();

    res.status(200).json({
        message: 'Testimonial deleted successfully.',
    });
});

exports.getMyTestimonials = catchAsync(async (req, res, next) => {
    const testimonials = await Testimonial.find({ user: req.user._id })
        .sort({ createdAt: -1 });

    res.status(200).json({
        count: testimonials.length,
        testimonials,
    });
});
