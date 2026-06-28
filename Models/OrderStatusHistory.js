const mongoose = require("mongoose");

const orderStatusHistorySchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    fromStatus: String,
    toStatus: { type: String, required: true, index: true },
    note: String,
    changedByRole: { type: String, enum: ["admin", "seller", "user", "system"], default: "system" },
    changedBy: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true }
);

module.exports = mongoose.model("OrderStatusHistory", orderStatusHistorySchema);
