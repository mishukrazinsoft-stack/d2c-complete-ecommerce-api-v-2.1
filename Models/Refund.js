const mongoose = require("mongoose");

const refundSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    paymentTransaction: { type: mongoose.Schema.Types.ObjectId, ref: "PaymentTransaction" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["requested", "approved", "processing", "refunded", "rejected", "cancelled"],
      default: "requested",
      index: true,
    },
    providerRefundId: String,
    processedAt: Date,
    processedByRole: { type: String, enum: ["admin", "seller", "system"] },
    processedBy: { type: mongoose.Schema.Types.ObjectId },
    note: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Refund", refundSchema);
