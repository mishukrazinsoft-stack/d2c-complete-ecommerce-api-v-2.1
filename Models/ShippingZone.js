const mongoose = require("mongoose");

const shippingZoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    countries: { type: [String], default: [] },
    cities: { type: [String], default: [] },
    areas: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ShippingZone", shippingZoneSchema);
