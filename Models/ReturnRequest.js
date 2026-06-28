const mongoose = require("mongoose");

const returnItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "ProductVariant" },
    quantity: { type: Number, required: true, min: 1 },
    reason: String,
    condition: { type: String, enum: ["unopened", "opened", "damaged", "wrong_item", "other"], default: "other" },
  },
  { _id: false }
);

const returnRequestSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [returnItemSchema], default: [] },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: [
        "requested",
        "approved",
        "rejected",
        "pickup_scheduled",
        "picked_up",
        "received",
        "refunded",
        "cancelled",
      ],
      default: "requested",
      index: true,
    },
    pickupAddress: mongoose.Schema.Types.Mixed,
    images: { type: [String], default: [] },
    adminNote: String,
    refund: { type: mongoose.Schema.Types.ObjectId, ref: "Refund" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ReturnRequest", returnRequestSchema);
