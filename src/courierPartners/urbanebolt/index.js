const client = require("./client");
const mapper = require("./mapper");

module.exports = {

    async createOrder(order) {

        const payload = mapper.createOrder(order);
        const { data } = await client.createOrder(payload);

        return data;
    },

    async bulkCreateOrders(orders) {

        const payload = mapper.bulkCreateOrders(orders);
        const { data } = await client.bulkCreateOrders(payload);

        return data;
    },

    async trackOrder(aws) {

        const { data } = await client.trackOrder(aws);

        return data;
    },

    async cancelOrder(aws) {

        const { data } = await client.cancelOrder(aws);

        return data;
    },

};