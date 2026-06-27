const { logger } = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
    logger.error(
        {
            err,
            req: {
                method: req.method,
                url: req.url,
            },
        },
        "Unhandled error"
    );

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal server error",
    });
};

module.exports = { errorHandler };