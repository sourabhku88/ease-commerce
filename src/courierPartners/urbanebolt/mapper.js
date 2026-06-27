module.exports = {

    createOrder(order) {
        return {
            customerCode: order.customerCode,
            orderNumber: order.orderNumber,
            declaredValue: order.declaredValue,
            collectableValue: order.collectableValue,
            serviceType: order.serviceType,
            payMode: order.paymentMode,
            invoiceNumber: order.invoiceNumber,
            invoiceDate: order.invoiceDate,
            invoiceValue: order.invoiceValue,
            itemDescription: order.itemDescription,
            itemQuantity: order.itemQuantity,
            weight: order.weight,
            length: order.length,
            breadth: order.breadth,
            height: order.height,
            pieces: order.pieces,
            rtnName: order.rtnName,
            rtnMobile: order.rtnMobile,
            rtnEmail: order.rtnEmail,
            rtnAddress: order.rtnAddress,
            rtnCity: order.rtnCity,
            rtnState: order.rtnState,
            rtnCountry: order.rtnCountry,
            rtnPincode: order.rtnPincode,
            rtnAddressType: order.rtnAddressType,
            shprName: order.shprName,
            shprMobile: order.shprMobile,
            shprEmail: order.shprEmail,
            shprAddress: order.shprAddress,
            shprCity: order.shprCity,
            shprState: order.shprState,
            shprCountry: order.shprCountry,
            shprPincode: order.shprPincode,
            shprAddressType: order.shprAddressType,
            consName: order.consName,
            consMobile: order.consMobile,
            consEmail: order.consEmail,
            consAddress: order.consAddress,
            consCity: order.consCity,
            consState: order.consState,
            consCountry: order.consCountry,
            consPincode: order.consPincode,
            consAddressType: order.consAddressType
        };
    },

    bulkCreateOrders(orders) {

        if (!Array.isArray(orders)) {
            throw new Error("Orders must be an array.");
        }

        if (orders.length > 100) {
            throw new Error("Maximum 100 orders are allowed.");
        }

        return orders.map(order => this.createOrder(order));
    }

};