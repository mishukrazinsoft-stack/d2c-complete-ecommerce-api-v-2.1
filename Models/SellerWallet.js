const mongoose = require("mongoose");

const sellerWalletSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "Seller", required: true, unique: true, index: true },
    balance: { type: Number, default: 0, min: 0 },
    pendingBalance: { type: Number, default: 0, min: 0 },
    lifetimeEarnings: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: "BDT" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SellerWallet", sellerWalletSchema);
