const validateMiddleware = (schema, property = "body") => {

    return (req, res, next) => {

        const { error, value } = schema.validate(
            req[property],
            {
                abortEarly: false,
                stripUnknown: true
            }
        );

        if (error) {

            const errors = error.details.map((item) => ({
                field: item.path.join("."),
                message: item.message
            }));

            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors
            });
        }

        req[property] = value;

        next();
    };
};

module.exports = validateMiddleware;