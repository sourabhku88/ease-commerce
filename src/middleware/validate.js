const AppError = require("../utils/AppError");

module.exports = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const message = error.details
                .map(err =>
                    err.message.replace(/\"/g, "") // REMOVE QUOTES
                )
                .join(", ");

            return next(new AppError(message, 400));
        }

        next();
    };
};