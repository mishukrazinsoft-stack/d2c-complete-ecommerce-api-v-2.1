const mongoose = require("mongoose");

const sellerPayoutSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "Seller", required: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: "BDT" },
    method: { type: String, default: "bank_transfer" },
    accountDetails: mongoose.Schema.Types.Mixed,
    status: { type: String, enum: ["requested", "approved", "processing", "paid", "rejected", "cancelled"], default: "requested" },
    requestedAt: { type: Date, default: Date.now },
    processedAt: Date,
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    note: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("SellerPayout", sellerPayoutSchema);
