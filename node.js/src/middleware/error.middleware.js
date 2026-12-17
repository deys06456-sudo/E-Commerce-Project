const errorMiddleware = (err, req, res, _next) => {

    let statusCode = err.statusCode || 500;

    let message = err.message || "Internal Server Error";

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = err.message;
    }

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID format";
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = "Duplicate value already exists";
    }

    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid token";
    }

    if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Token expired";
    }

    if (process.env.NODE_ENV === "production" && statusCode === 500) {
        message = "Internal Server Error";
    }

    console.error("Error:", err.message);

    return res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorMiddleware;