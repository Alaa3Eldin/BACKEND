const Category = require('../models/category.model');
const AppError = require('../utils/error.util');
const catchAsync = require('../utils/catch-async.util');
const slugify = require('slugify');

exports.createCategory = catchAsync(async (req, res, next) => {
  const { name, description, parentCategory } = req.body;
  if (!name) return next(new AppError('Category name is required', 400));

  if (await Category.findOne({ name }))
    return next(new AppError('Category with this name already exists', 400));

  const category = await Category.create({
    name,
    slug: slugify(name, { lower: true, strict: true }),
    description,
    image: req.file ? `/uploads/${req.file.filename}` : null,
    parentCategory,
  });

  res.status(201).json({
    status: 'success',
    message: 'Category created successfully',
    data: category,
  });
});

exports.getAllCategories = catchAsync(async (req, res) => {
  const filter = req.user?.role === 'user' ? { isActive: true } : {};
  const categories = await Category.find(filter)
    .populate('subcategories', 'name slug')
    .populate('parentCategory', 'name slug')
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: categories.length,
    data: categories,
  });
});

// 🔵 جلب تصنيف واحد
exports.getCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.id })
    .populate('subcategories', 'name slug')
    .populate('products', 'name price isFeatured');

  if (!category) return next(new AppError('Category not found', 404));

  res.status(200).json({ status: 'success', data: category });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
  const updates = {
    ...req.body,
    ...(req.body.name && { slug: slugify(req.body.name, { lower: true, strict: true }) }),
    ...(req.file && { image: `/uploads/${req.file.filename}` }),
  };

  const category = await Category.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!category) return next(new AppError('Category not found', 404));

  res.status(200).json({
    status: 'success',
    message: 'Category updated successfully',
    data: category,
  });
});

exports.deleteCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isDeleted: true, isActive: false },
    { new: true }
  );
  if (!category) return next(new AppError('Category not found', 404));

  res.status(200).json({
    status: 'success',
    message: 'Category deleted (soft delete)',
    data: category,
  });
});

exports.toggleCategoryActive = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found', 404));

  category.isActive = !category.isActive;
  await category.save();

  res.status(200).json({
    status: 'success',
    message: `Category ${category.isActive ? 'activated' : 'deactivated'} successfully`,
    data: category,
  });
});
