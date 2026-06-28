const express = require("express");
const router = express.Router();
const AuditLog = require("../Controllers/AuditLogController");
const { isAdmin } = require("../middleware/auth");

router.get("/", isAdmin, AuditLog.findAll);

module.exports = router;
