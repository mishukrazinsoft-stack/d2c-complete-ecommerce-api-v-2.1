const express = require("express");
const router = express.Router();
const Coupon = require("../Controllers/CouponController");
const { isUser } = require("../middleware/user");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/validate", isUser, Coupon.validate);
router.post("/", auth(["admin", "seller"]), Coupon.create);
router.get("/", auth(["admin", "seller"]), Coupon.findAll);
router.get("/:id", auth(["admin", "seller"]), Coupon.findOne);
router.put("/:id", auth(["admin", "seller"]), Coupon.update);
router.delete("/:id", auth(["admin", "seller"]), Coupon.delete);

module.exports = router;
