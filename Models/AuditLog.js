const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    actorRole: { type: String, enum: ["admin", "seller", "user", "system"], default: "system", index: true },
    actor: { type: mongoose.Schema.Types.ObjectId, index: true },
    action: { type: String, required: true, trim: true, index: true },
    module: { type: String, required: true, trim: true, index: true },
    resource: { type: mongoose.Schema.Types.ObjectId, index: true },
    resourceModel: String,
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed,
    ip: String,
    userAgent: String,
    message: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
