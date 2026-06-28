const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "ProductVariant" },
    sku: String,
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    returnRequest: { type: mongoose.Schema.Types.ObjectId, ref: "ReturnRequest" },
    direction: { type: String, enum: ["in", "out", "reserve", "release", "adjust", "return"], required: true },
    type: {
      type: String,
      enum: ["initial", "purchase", "sale", "reserve", "release", "cancel", "return", "damage", "manual_adjustment"],
      required: true,
    },
    quantity: { type: Number, required: true, min: 0 },
    previousStock: { type: Number, default: 0, min: 0 },
    newStock: { type: Number, default: 0, min: 0 },
    reason: String,
    note: String,
    createdByRole: { type: String, enum: ["admin", "seller", "user", "system"], default: "system" },
    createdBy: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StockMovement", stockMovementSchema);
