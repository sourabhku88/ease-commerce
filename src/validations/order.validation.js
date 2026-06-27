const Joi = require("joi");

const createOrderSchema = Joi.object({
    customerCode: Joi.string().required(),
    orderNumber: Joi.string().required(),

    declaredValue: Joi.number().required(),
    collectableValue: Joi.number().required(),

    serviceType: Joi.string().required(),
    payMode: Joi.string().valid("PREPAID", "COD").required(),

    invoiceNumber: Joi.string().required(),
    invoiceDate: Joi.date().required(),
    invoiceValue: Joi.number().required(),

    itemDescription: Joi.string().required(),
    itemQuantity: Joi.number().integer().min(1).required(),

    weight: Joi.number().positive().required(),
    length: Joi.number().positive().required(),
    breadth: Joi.number().positive().required(),
    height: Joi.number().positive().required(),
    pieces: Joi.number().integer().min(1).required(),

    // Return
    rtnName: Joi.string().required(),
    rtnMobile: Joi.string().required(),
    rtnEmail: Joi.string().email().required(),
    rtnAddress: Joi.string().required(),
    rtnCity: Joi.string().required(),
    rtnState: Joi.string().required(),
    rtnCountry: Joi.string().required(),
    rtnPincode: Joi.string().required(),
    rtnAddressType: Joi.string().required(),

    // Shipper
    shprName: Joi.string().required(),
    shprMobile: Joi.string().required(),
    shprEmail: Joi.string().email().required(),
    shprAddress: Joi.string().required(),
    shprCity: Joi.string().required(),
    shprState: Joi.string().required(),
    shprCountry: Joi.string().required(),
    shprPincode: Joi.string().required(),
    shprAddressType: Joi.string().required(),

    // Consignee
    consName: Joi.string().required(),
    consMobile: Joi.string().required(),
    consEmail: Joi.string().email().required(),
    consAddress: Joi.string().required(),
    consCity: Joi.string().required(),
    consState: Joi.string().required(),
    consCountry: Joi.string().required(),
    consPincode: Joi.string().required(),
    consAddressType: Joi.string().required(),
    courier_partner: Joi.string().required()
});

module.exports = {
    createOrderSchema
};