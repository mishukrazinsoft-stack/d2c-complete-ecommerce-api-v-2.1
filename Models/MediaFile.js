const mongoose = require("mongoose");

const mediaFileSchema = new mongoose.Schema(
  {
    ownerRole: { type: String, enum: ["admin", "seller", "user", "system"], default: "system" },
    owner: { type: mongoose.Schema.Types.ObjectId },
    originalName: { type: String, required: true },
    filename: { type: String, required: true },
    path: { type: String, required: true },
    url: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 0 },
    module: { type: String, default: "general" },
    alt: String,
    title: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("MediaFile", mediaFileSchema);
