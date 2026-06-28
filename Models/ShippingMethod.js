const mongoose = require("mongoose");

const shippingMethodSchema = new mongoose.Schema(
  {
    zone: { type: mongoose.Schema.Types.ObjectId, ref: "ShippingZone" },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    charge: { type: Number, required: true, min: 0 },
    freeAboveAmount: { type: Number, default: 0, min: 0 },
    estimatedDays: { type: String, default: "2-5 days" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ShippingMethod", shippingMethodSchema);
