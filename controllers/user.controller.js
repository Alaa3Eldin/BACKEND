const User = require('../models/user.model');
const AppError = require('../utils/error.util');
const catchAsync = require('../utils/catch-async.util');

// Update Profile
exports.updateProfile = catchAsync(async (req, res, next) => {
  const { name, phone } = req.body;

  if (!name && !phone) {
    return next(new AppError('Please provide at least one field to update', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) return next(new AppError('User not found', 404));

  res.status(200).json({
    status: 'success',
    message: 'Profile updated successfully',
    data: user,
  });
});

// Add Address
exports.addAddress = catchAsync(async (req, res, next) => {
  const { label, street, city, country, postalCode, isDefault } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) return next(new AppError('User not found', 404));

  if (isDefault) user.addresses.forEach((addr) => (addr.isDefault = false));

  user.addresses.push({ label, street, city, country, postalCode, isDefault });
  await user.save();

  res.status(201).json({
    status: 'success',
    message: 'Address added successfully',
    data: user.addresses,
  });
});

// Update Address
exports.updateAddress = catchAsync(async (req, res, next) => {
  const { addressId } = req.params;
  const updates = req.body;
  const user = await User.findById(req.user._id);

  if (!user) return next(new AppError('User not found', 404));

  const address = user.addresses.id(addressId);
  if (!address) return next(new AppError('Address not found', 404));

  if (updates.isDefault) user.addresses.forEach((addr) => (addr.isDefault = false));

  Object.assign(address, updates);
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Address updated successfully',
    data: user.addresses,
  });
});

// Delete Address
exports.deleteAddress = catchAsync(async (req, res, next) => {
  const { addressId } = req.params;
  const user = await User.findById(req.user._id);

  if (!user) return next(new AppError('User not found', 404));

  const address = user.addresses.id(addressId);
  if (!address) return next(new AppError('Address not found', 404));

  address.deleteOne();
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Address deleted successfully',
    data: user.addresses,
  });
});

// Delete Account (Soft Delete)
exports.deleteAccount = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user) return next(new AppError('User not found', 404));
  if (user.isDeleted) return next(new AppError('Account already deleted', 400));

  user.isDeleted = true;
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Account deleted successfully.',
  });
});

exports.toggleActiveStatus = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  const user = await User.findById(userId);

  if (!user) return next(new AppError('User not found', 404));

  user.isActive = !user.isActive;
  await user.save();

  res.status(200).json({
    status: 'success',
    message: `User is now ${user.isActive ? 'active' : 'inactive'}`,
  });
});

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find({ isDeleted: false }).select('-password');
  res.status(200).json({
    status: 'success',
    results: users.length,
    data: users,
  });
});
