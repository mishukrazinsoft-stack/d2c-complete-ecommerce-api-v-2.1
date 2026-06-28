const mongoose = require("mongoose");

const ColorSchema = new mongoose.Schema(
  {
    color: { type: String, required: true, unique: true, trim: true },
    description: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Color", ColorSchema);
