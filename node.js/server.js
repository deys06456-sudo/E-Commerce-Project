require('dotenv').config();

const express = require('express');
const helmet = require('helmet');

// DATABASE CONNECTION
const DBConnection = require('./src/config/dbconfig');


// INITIALIZE EXPRESS
const app = express();

// SECURITY MIDDLEWARE
app.use(helmet());


// BODY PARSER
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IMPORT ROUTERS
const authRouter = require('./src/router/auth-router');
const productRouter = require('./src/router/product-router');
const orderRouter = require('./src/router/order-router');
const analyticsRouter = require('./src/router/anaytics-router');
const categoryRouter = require('./src/router/category-router');

// logger
const logger = require('./src/utils/logger');

// IMPORT ERROR MIDDLEWARE
const errorMiddleware = require('./src/middleware/error.middleware');

// ROUTER MOUNT
app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/orders', orderRouter);
app.use('/api/admin', analyticsRouter);
app.use('/api/categories', categoryRouter);


// GLOBAL ERROR HANDLER
app.use(errorMiddleware);

// START SERVER
const PORT = process.env.PORT || 3006;

const startServer = async () => {
    try {

        // DATABASE CONNECTION
        await DBConnection();

        // START EXPRESS SERVER
        app.listen(PORT, () => {
            logger.info(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        logger.error(`Server startup failed: ${error.message}`);
        process.exit(1);
    }
};

// RUN SERVER
startServer();

