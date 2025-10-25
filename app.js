
const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db.config');
const AppError = require('./utils/error.util');
const globalErrorHandler = require('./middlewares/errorHandler.middleware');
const corsMiddleware = require('./middlewares/cors.middleware');

dotenv.config();
connectDB();

const app = express();
app.use(express.json()); 
app.use('/uploads', express.static('uploads'));

app.use(corsMiddleware);


//  Route Imports

const authRoutes = require('./routes/auth.route');
const userRoutes = require('./routes/user.route');
const productRoutes = require('./routes/product.route');
const categoryRoutes = require('./routes/category.route');
const cartRoutes = require('./routes/cart.route');
const orderRoutes = require('./routes/order.route');
const testimonialRoutes = require('./routes/testimonial.route');
const fqaRoutes = require('./routes/fqa.route');


//  Mount Routes

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/fqa', fqaRoutes);


//  Handle Undefined Routes

app.use((req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server`, 404));
});


//  Global Error Handler

app.use(globalErrorHandler);


//  Start Server

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});
