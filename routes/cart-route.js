const express = require("express");
const router = express.Router();
const Cart = require("../Controllers/CartController");
const { isUser } = require("../middleware/user");

router.get("/", isUser, Cart.getMyCart);
router.post("/items", isUser, Cart.addItem);
router.put("/items/:itemId", isUser, Cart.updateItem);
router.delete("/items/:itemId", isUser, Cart.removeItem);
router.post("/coupon", isUser, Cart.applyCoupon);
router.delete("/coupon", isUser, Cart.removeCoupon);
router.delete("/", isUser, Cart.clearCart);

module.exports = router;
