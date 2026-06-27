module.exports.response = (res, statusCode, message, data = null, error = null) => {
    return res.status(statusCode).json({
        success: statusCode >= 200 && statusCode < 300, message, error, data,
    });
};