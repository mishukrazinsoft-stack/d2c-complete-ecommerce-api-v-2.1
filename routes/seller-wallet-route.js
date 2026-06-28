const express = require("express");
const router = express.Router();
const SellerWallet = require("../Controllers/SellerWalletController");
const { isSeller } = require("../middleware/seller");
const { isAdmin } = require("../middleware/auth");
const { auth } = require("../middleware/multi-auth-combo");

router.get("/my", isSeller, SellerWallet.myWallet);
router.get("/", isAdmin, SellerWallet.allWallets);
router.post("/payouts", isSeller, SellerWallet.requestPayout);
router.get("/payouts", auth(["admin", "seller"]), SellerWallet.payouts);
router.patch("/payouts/:id/status", isAdmin, SellerWallet.updatePayoutStatus);

module.exports = router;
