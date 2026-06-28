const mongoose = require("mongoose");

const paymentTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    provider: { type: String, default: "manual" },
    method: { type: String, required: true, trim: true },
    gatewayTransactionId: { type: String, trim: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "BDT", uppercase: true },
    status: {
      type: String,
      enum: ["initiated", "pending", "authorized", "paid", "failed", "cancelled", "refunded", "partially_refunded"],
      default: "initiated",
      index: true,
    },
    paidAt: Date,
    failedReason: String,
    rawResponse: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

module.exports = mongoose.model("PaymentTransaction", paymentTransactionSchema);
