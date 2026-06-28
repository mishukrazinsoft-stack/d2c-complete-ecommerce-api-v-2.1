const mongoose = require("mongoose");

const SizeSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, unique: true, trim: true },
    description: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Size", SizeSchema);
