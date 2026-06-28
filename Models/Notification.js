const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    receiverRole: { type: String, enum: ["admin", "seller", "user"], required: true, index: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: { type: String, default: "general", index: true },
    isRead: { type: Boolean, default: false, index: true },
    data: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
