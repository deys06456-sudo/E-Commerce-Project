
const dotenv = require("dotenv");
dotenv.config();

const requiredEnv = [
    "MONGODB_URL",
    "JWT_SECRET"
];

// Check required environment variables
requiredEnv.forEach((key) => {
    if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
});

const environment = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: process.env.PORT || 3000,

    MONGODB_URL: process.env.MONGODB_URL,

    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d"
};

module.exports = environment;
