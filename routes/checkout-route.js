const express = require("express");
const router = express.Router();
const Checkout = require("../Controllers/CheckoutController");
const { isUser } = require("../middleware/user");

router.post("/summary", isUser, Checkout.summary);
router.post("/place-order", isUser, Checkout.placeOrder);

module.exports = router;
