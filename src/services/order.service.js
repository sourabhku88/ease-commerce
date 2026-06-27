const { Order } = require("../database/models");
const AppError = require("../utils/AppError");
const courierExecutor = require("../courierPartners/core/courierExecutor");

module.exports.createOrderService = async (payload) => {

    //   check in ourDB first

    await courierExecutor.execute(payload.courier_partner, "createOrder", payload);

    return Order.create(payload);
};


module.exports.trackOrderService = async (params) => {
    //   check in ourDB first

    return courierExecutor.execute(params.courier_partner, "trackOrder", params.awb);
};

module.exports.cancelOrderService = async (params) => {
    //   check in ourDB first

    return courierExecutor.execute(params.courier_partner, "cancelOrder", params.awb);
};

module.exports.bulkCreateOrdersService = async (payload) => {
    //   check in ourDB first
    const result = await courierExecutor.execute(payload.courier_partner, "bulkCreateOrders", payload.orders);

    return result;
}