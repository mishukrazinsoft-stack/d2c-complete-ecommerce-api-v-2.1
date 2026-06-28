const express = require("express");
const router = express.Router();
const Wishlist = require("../Controllers/WishlistController");
const { isUser } = require("../middleware/user");

router.get("/", isUser, Wishlist.getMyWishlist);
router.post("/", isUser, Wishlist.add);
router.delete("/:itemId", isUser, Wishlist.remove);
router.delete("/", isUser, Wishlist.clear);

module.exports = router;
