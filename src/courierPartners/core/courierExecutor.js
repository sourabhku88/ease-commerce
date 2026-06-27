const { logger } = require("../../utils/logger.js");
const { getCourier } = require("./courierFactory.js");
const retryHandler = require("./retryHandler.js");

const execute = async (courierName, operation, order, context = {}) => {

    const courier = getCourier(courierName);
    try {
        const response = retryHandler(() => courier[operation](order), { retries: 3, baseDelay: 500 });

        return response;
    } catch (err) {
        if (err.code === "AUTH_FAILED") {
            try {
                await courier.refreshAuthIfNeeded(err);
                return await courier[operation](await courier.buildPayload(order));
            } catch (authErr) {
                err = authErr;
            }
        }

        const normalizedError = normalizeCourierError(err, courierName);

        logger.error("Courier failure", {
            order_id: order.orderNumber,
            courier_partner: courierName,
            error_type: normalizedError.code,
            stack: err.stack
        });

        throw normalizedError;
    }
};


const normalizeCourierError = (err, courier) => {
    if (err.status >= 400 && err.status < 500) {
        return {
            status: 400,
            code: "COURIER_CLIENT_ERROR",
            message: "Courier rejected the request",
            courier
        };
    }

    return {
        status: 502,
        code: "COURIER_SERVICE_FAILURE",
        message: "Courier service unavailable",
        courier
    };
};

module.exports = { execute };