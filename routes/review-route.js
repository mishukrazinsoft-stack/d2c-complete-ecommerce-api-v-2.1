const express = require("express");
const router = express.Router();
const Review = require("../Controllers/ReviewController");
const { isUser } = require("../middleware/user");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/", isUser, Review.create);
router.get("/my", isUser, Review.myReviews);
router.get("/product/:productId", Review.productReviews);
router.get("/", auth(["admin", "seller"]), Review.findAll);
router.patch("/:id/status", auth(["admin", "seller"]), Review.updateStatus);
router.delete("/:id", auth(["admin", "user"]), Review.delete);

module.exports = router;
