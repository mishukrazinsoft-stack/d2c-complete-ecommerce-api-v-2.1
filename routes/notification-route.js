const express = require("express");
const router = express.Router();
const Notification = require("../Controllers/NotificationController");
const { auth } = require("../middleware/multi-auth-combo");

router.get("/my", auth(["admin", "seller", "user"]), Notification.myNotifications);
router.post("/", auth(["admin"]), Notification.create);
router.patch("/:id/read", auth(["admin", "seller", "user"]), Notification.markRead);
router.patch("/read-all", auth(["admin", "seller", "user"]), Notification.markAllRead);

module.exports = router;
