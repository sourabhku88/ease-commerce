const asyncHandler = require("../middleware/asyncHandler");
const { createOrderService, trackOrderService, cancelOrderService, bulkCreateOrdersService } = require("../services/order.service");
const { response } = require("../utils/response");

module.exports.createOrder = asyncHandler(async (req, res) => {
    const order = await createOrderService(req.body);

    return response(res, 201, "Order created successfully", order);
});

module.exports.trackOrder = asyncHandler(async (req, res) => {
    const order = await trackOrderService(req.params);

    return response(res, 200, "Order fetched successfully", order);
});

module.exports.cancelOrder = asyncHandler(async (req, res) => {
    const order = await cancelOrderService(req.params);

    return response(res, 200, "Order successfully cancelled", order);
});

module.exports.bulkCreateOrders = asyncHandler(async (req, res) => {
    // if we will not user bulk api thne we should implement chunking or p-limit for handal concurrency limits
    const orders = await bulkCreateOrdersService(req.body);

    return response(res, 200, "Orders bulk created successfully", orders);
});