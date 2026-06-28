const express = require("express");
const router = express.Router();
const OrderStatus = require("../Controllers/OrderStatusController");
const { auth } = require("../middleware/multi-auth-combo");

router.get("/:orderId", auth(["admin", "seller", "user"]), OrderStatus.histories);
router.patch("/:orderId", auth(["admin", "seller"]), OrderStatus.updateStatus);

module.exports = router;
