const express = require("express");
const router = express.Router();
const ProductVariant = require("../Controllers/ProductVariantController");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/", auth(["admin", "seller"]), ProductVariant.create);
router.get("/", ProductVariant.findAll);
router.get("/:id", ProductVariant.findOne);
router.put("/:id", auth(["admin", "seller"]), ProductVariant.update);
router.patch("/:id/stock", auth(["admin", "seller"]), ProductVariant.adjustStock);
router.delete("/:id", auth(["admin", "seller"]), ProductVariant.delete);

module.exports = router;
