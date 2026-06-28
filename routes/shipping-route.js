const express = require("express");
const router = express.Router();
const Shipping = require("../Controllers/ShippingController");
const { isAdmin } = require("../middleware/auth");

router.get("/zones", Shipping.zones);
router.post("/zones", isAdmin, Shipping.createZone);
router.get("/methods", Shipping.methods);
router.post("/methods", isAdmin, Shipping.createMethod);
router.put("/methods/:id", isAdmin, Shipping.updateMethod);

module.exports = router;
