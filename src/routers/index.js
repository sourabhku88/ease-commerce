const express = require("express");
const router = express.Router();

router.use("/v1/order", require("../routers/order.routes"));
module.exports = router;