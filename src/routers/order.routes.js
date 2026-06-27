const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controller");
const validate = require("../middleware/validate");
const { createOrderSchema } = require("../validations/order.validation");

router.post("/", validate(createOrderSchema), orderController.createOrder);
router.get("/:awb/track/:courier_partner", orderController.trackOrder);
router.post("/:awb/cancel/:courier_partner", orderController.cancelOrder);
router.post("/bulk", validate(createOrderSchema), orderController.bulkCreateOrders);

module.exports = router;