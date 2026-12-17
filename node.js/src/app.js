
const express = require('express');
const helmet = require('helmet');

// INITIALIZE EXPRESS
const app = express();

// SECURITY MIDDLEWARE
app.use(helmet());

// BODY PARSER
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IMPORT ROUTERS
const authRouter = require('./router/auth-router');
const productRouter = require('./router/product-router');
const orderRouter = require('./router/order-router');
const analyticsRouter = require('./router/anaytics-router');
const categoryRouter = require('./router/category-router');

// IMPORT ERROR MIDDLEWARE
const errorMiddleware = require('./middleware/error.middleware');

// HEALTH CHECK
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'E-Commerce API is running'
    });
});

// ROUTER MOUNT
app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/orders', orderRouter);
app.use('/api/admin', analyticsRouter);
app.use('/api/categories', categoryRouter);

// GLOBAL ERROR HANDLER
app.use(errorMiddleware);

// EXPORT APP
module.exports = app;
