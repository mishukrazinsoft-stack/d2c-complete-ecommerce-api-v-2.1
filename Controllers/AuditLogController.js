const tryTocatchFn = require("../middleware/tryToCatchFn");
const AuditLog = require("../Models/AuditLog");

exports.findAll = tryTocatchFn(async (req, res) => {
  const filter = {};
  if (req.query.module) filter.module = req.query.module;
  if (req.query.action) filter.action = req.query.action;
  if (req.query.actorRole) filter.actorRole = req.query.actorRole;
  const logs = await AuditLog.find(filter).sort("-createdAt").limit(Number(req.query.limit || 100));
  res.status(200).json({ success: true, message: "Audit logs found", data: logs });
});
