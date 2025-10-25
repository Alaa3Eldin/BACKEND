const Product = require('../models/product.model');
const AppError = require('../utils/error.util');
const catchAsync = require('../utils/catch-async.util');
const slugify = require('slugify');

const validateProductData = ({ name, price, stock }) => {
  if (!name) throw new AppError('Product name is required', 400);
  if (price == null || price <= 0) throw new AppError(`Invalid price for product: ${name}`, 400);
  if (stock == null || stock < 0) throw new AppError(`Invalid stock for product: ${name}`, 400);
};

exports.createProduct = catchAsync(async (req, res, next) => {
  const { name, description, price, discountPercentage = 0, category, brand, stock, tags, isFeatured } = req.body;
  if (!description || !category)
    return next(new AppError('Description and category are required', 400));

  validateProductData({ name, price, stock });

  const images = req.files?.length
    ? req.files.map(f => `/uploads/${f.filename}`)
    : Array.isArray(req.body.images)
      ? req.body.images
      : req.body.images ? [req.body.images] : [];

  const product = await Product.create({
    name,
    slug: slugify(name, { lower: true, strict: true }),
    description,
    images,
    price,
    discountPercentage,
    finalPrice: price - price * (discountPercentage / 100),
    category,
    brand,
    stock,
    tags,
    isFeatured: !!isFeatured,
  });

  res.status(201).json({
    status: 'success',
    message: '✅ Product created successfully',
    data: product,
  });
});

exports.getFeaturedProducts = catchAsync(async (req, res) => {
  const { category, brand, minPrice, maxPrice, search, tag } = req.query;

  const filter = {
    isDeleted: false,
    isFeatured: true,
    ...(category && { category }),
    ...(brand && { brand }),
    ...(tag && { tags: { $in: [tag] } }),
    ...(search && { name: { $regex: search, $options: 'i' } }),
  };

  if (minPrice || maxPrice) {
    filter.finalPrice = {};
    if (minPrice) filter.finalPrice.$gte = +minPrice;
    if (maxPrice) filter.finalPrice.$lte = +maxPrice;
  }

  const products = await Product.find(filter).populate('category', 'name');

  res.status(200).json({
    status: 'success',
    results: products.length,
    data: products,
  });
});

exports.getAllProducts = catchAsync(async (req, res) => {
  const { category, brand, search, tag } = req.query;

  const filter = {
    isDeleted: false,
    ...(category && { category }),
    ...(brand && { brand }),
    ...(tag && { tags: { $in: [tag] } }),
    ...(search && { name: { $regex: search, $options: 'i' } }),
  };

  const products = await Product.find(filter).populate('category', 'name');

  res.status(200).json({
    status: 'success',
    results: products.length,
    data: products,
  });
});

exports.getProduct = catchAsync(async (req, res, next) => {
  const filter = {
    $or: [{ slug: req.params.idOrSlug }],
    isDeleted: false,
    ...(!req.user || req.user.role !== 'admin' ? { isFeatured: true } : {}),
  };

  const product = await Product.findOne(filter).populate('category', 'name');
  if (!product) return next(new AppError('Product not found', 404));

  res.status(200).json({ status: 'success', data: product });
});

exports.getProductsByCategory = catchAsync(async (req, res, next) => {
  const products = await Product.find({
    category: req.params.category,
    isDeleted: false,
    isFeatured: true,
  }).populate('category', 'name');

  if (!products.length) return next(new AppError('Products not found', 404));

  res.status(200).json({
    status: 'success',
    results: products.length,
    data: products,
  });
});

exports.updateProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: false });
  if (!product) return next(new AppError('Product not found', 404));

  if (req.files?.length)
    product.images.push(...req.files.map(f => `/uploads/${f.filename}`));

  Object.assign(product, req.body);
  validateProductData(product);

  product.finalPrice = product.price - product.price * (product.discountPercentage / 100);
  if (req.body.name)
    product.slug = slugify(req.body.name, { lower: true, strict: true });

  await product.save();

  res.status(200).json({
    status: 'success',
    message: '✅ Product updated successfully',
    data: product,
  });
});

exports.deleteProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
  if (!product) return next(new AppError('Product not found', 404));

  res.status(200).json({
    status: 'success',
    message: '🗑️ Product soft deleted successfully',
  });
});

exports.toggleFeatured = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));

  product.isFeatured = !product.isFeatured;
  await product.save();

  res.status(200).json({
    status: 'success',
    message: `Product is now ${product.isFeatured ? 'featured' : 'unfeatured'}`,
    data: product,
  });
});
