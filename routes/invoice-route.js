const express = require("express");
const router = express.Router();
const Invoice = require("../Controllers/InvoiceController");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/order/:orderId", auth(["admin"]), Invoice.createForOrder);
router.get("/", auth(["admin", "user"]), Invoice.findAll);
router.get("/:id", auth(["admin", "user"]), Invoice.findOne);

module.exports = router;
