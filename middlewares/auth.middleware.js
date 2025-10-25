const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const AppError = require('../utils/error.util');
const catchAsync = require('../utils/catch-async.util');

// Middleware to verify JWT token
exports.authenticate = catchAsync(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError('You are not logged in! Please log in to access.', 401));
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
        return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    if (currentUser.isDeleted) {
        return next(new AppError('This account has been deleted. Contact support if this is a mistake.', 403));
    }

    if (currentUser.isActive === false) {
        return next(new AppError('This account is inactive. Please contact support.', 403));
    }

    req.user = currentUser;
    next();
});
