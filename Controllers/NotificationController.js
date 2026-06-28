const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Notification = require("../Models/Notification");
const { actorFromRequest } = require("../services/ecommerceService");

exports.myNotifications = tryTocatchFn(async (req, res) => {
  const actor = actorFromRequest(req);
  const notifications = await Notification.find({ receiverRole: actor.role, $or: [{ receiver: actor.id }, { receiver: null }, { receiver: { $exists: false } }] }).sort("isRead -createdAt");
  res.status(200).json({ success: true, message: "Notifications found", data: notifications });
});

exports.create = tryTocatchFn(async (req, res) => {
  const notification = await Notification.create(req.body);
  res.status(201).json({ success: true, message: "Notification created", data: notification });
});

exports.markRead = tryTocatchFn(async (req, res, next) => {
  const actor = actorFromRequest(req);
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, receiverRole: actor.role, $or: [{ receiver: actor.id }, { receiver: null }, { receiver: { $exists: false } }] }, { isRead: true }, { new: true });
  if (!notification) return next(new ErrorResponse("Notification not found", 404));
  res.status(200).json({ success: true, message: "Notification marked as read", data: notification });
});

exports.markAllRead = tryTocatchFn(async (req, res) => {
  const actor = actorFromRequest(req);
  await Notification.updateMany({ receiverRole: actor.role, $or: [{ receiver: actor.id }, { receiver: null }, { receiver: { $exists: false } }] }, { isRead: true });
  res.status(200).json({ success: true, message: "All notifications marked as read" });
});
