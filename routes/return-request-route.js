const express = require("express");
const router = express.Router();
const ReturnRequest = require("../Controllers/ReturnRequestController");
const { isUser } = require("../middleware/user");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/", isUser, ReturnRequest.create);
router.get("/my", isUser, ReturnRequest.myReturns);
router.get("/", auth(["admin", "seller"]), ReturnRequest.findAll);
router.patch("/:id/status", auth(["admin", "seller"]), ReturnRequest.updateStatus);

module.exports = router;
