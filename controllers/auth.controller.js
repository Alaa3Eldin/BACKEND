const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/user.model');
const AppError = require('../utils/error.util');
const catchAsync = require('../utils/catch-async.util');

const generateToken = (user) =>
    jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET_KEY, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });

exports.register = (role) => {
    return catchAsync(async (req, res, next) => {
        const { name, email, password, phone, addresses } = req.body;
        if (!['user', 'admin'].includes(role)) {
            return next(new AppError('Invalid role specified', 400));
        }
        if (!name || !email || !password) {
            return next(new AppError('Name, email, and password are required', 400));
        }
        const exist = await User.findOne({ email });
        if (exist?.isDeleted) {
            Object.assign(exist, {
                name,
                password: await bcrypt.hash(password, 12),
                phone: phone || exist.phone,
                addresses: addresses || exist.addresses,
                role, isDeleted: false,
                isActive: true
            });
            await exist.save();
            const { password, ...userData } = exist.toObject();
            return res.status(200).json({
                status: 'success',
                message: 'Your account has been restored successfully!',
                token: generateToken(exist),
                data: userData
            });
        }

        if (existingUser) {
            return next(new AppError('User already exists with this email', 400));
        }
        const hashedPassword = await bcrypt.hash(password, 12);
        const newUser = await User.create({ name, email, password: hashedPassword, phone, addresses, role, });
        const token = generateToken(newUser);
        const userResponse = newUser.toObject();
        delete userResponse.password;
        res.status(201).json({ status: 'success', message: `${role.charAt(0).toUpperCase() + role.slice(1)} ${name} created successfully`, token, });
    });
};

exports.login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password)
        return next(new AppError('Email and password are required', 400));

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password)))
        return next(new AppError('Invalid email or password', 401));

    if (user.isDeleted)
        return next(new AppError('This account was deleted. Please register again to restore it.', 403));

    if (!user.isActive)
        return next(new AppError('This account is inactive. Please contact support.', 403));

    const token = generateToken(user);
    const { password: _, ...userData } = user.toObject();

    res.status(200).json({
        status: 'success',
        message: 'Login successful',
        token,
        data: userData,
    });
});

exports.getMe = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ status: 'success', message: 'User retrieved successfully', data: user, });
});
