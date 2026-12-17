
require('dotenv').config();

const app = require('./src/app');

// DATABASE CONNECTION
const DBConnection = require('./src/config/dbconfig');

// LOGGER
const logger = require('./src/utils/logger');

// SERVER PORT
const PORT = process.env.PORT || 3006;

// START SERVER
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


