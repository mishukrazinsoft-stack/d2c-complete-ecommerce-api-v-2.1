const express = require("express");
const router = express.Router();
const StockMovement = require("../Controllers/StockMovementController");
const { auth } = require("../middleware/multi-auth-combo");

router.get("/", auth(["admin", "seller"]), StockMovement.findAll);

module.exports = router;
