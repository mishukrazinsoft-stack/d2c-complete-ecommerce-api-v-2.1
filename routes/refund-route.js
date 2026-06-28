const express = require("express");
const router = express.Router();
const Refund = require("../Controllers/RefundController");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/", auth(["user", "admin"]), Refund.create);
router.get("/", auth(["user", "admin"]), Refund.findAll);
router.patch("/:id/status", auth(["admin"]), Refund.updateStatus);

module.exports = router;
