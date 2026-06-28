const express = require("express");
const router = express.Router();
const Payment = require("../Controllers/PaymentController");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/transactions", auth(["user", "admin"]), Payment.createTransaction);
router.post("/verify", auth(["user", "admin"]), Payment.verify);
router.get("/transactions", auth(["user", "admin"]), Payment.findAll);
router.get("/transactions/:id", auth(["user", "admin"]), Payment.findOne);

module.exports = router;
