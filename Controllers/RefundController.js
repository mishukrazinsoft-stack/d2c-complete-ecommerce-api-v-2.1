const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Refund = require("../Models/Refund");
const Order = require("../Models/Order");
const PaymentTransaction = require("../Models/PaymentTransaction");
const { actorFromRequest, createOrderHistory, createNotification, createAuditLog } = require("../services/ecommerceService");

exports.create = tryTocatchFn(async (req, res, next) => {
  const { order, amount, reason, paymentTransaction } = req.body;
  const query = req.user ? { _id: order, user: req.user._id } : { _id: order };
  const orderDoc = await Order.findOne(query);
  if (!orderDoc) return next(new ErrorResponse("Order not found", 404));
  const refund = await Refund.create({ order, amount: amount || orderDoc.totalPrice, reason, paymentTransaction, user: orderDoc.user });
  await createNotification({ receiverRole: "admin", title: "Refund requested", message: `Refund requested for order ${orderDoc.orderNumber}.`, type: "refund", data: { order: orderDoc._id, refund: refund._id } });
  await createAuditLog(req, { action: "create", module: "refund", resource: refund._id, resourceModel: "Refund", after: refund });
  res.status(201).json({ success: true, message: "Refund request created", data: refund });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const filter = req.user ? { user: req.user._id } : {};
  const refunds = await Refund.find(filter).populate("order", "orderNumber totalPrice status paymentStatus").populate("user", "name email").sort("-createdAt");
  res.status(200).json({ success: true, message: "Refunds found", data: refunds });
});

exports.updateStatus = tryTocatchFn(async (req, res, next) => {
  const { status, note, providerRefundId } = req.body;
  const refund = await Refund.findById(req.params.id);
  if (!refund) return next(new ErrorResponse("Refund not found", 404));
  refund.status = status || refund.status;
  refund.note = note || refund.note;
  refund.providerRefundId = providerRefundId || refund.providerRefundId;
  if (["refunded", "rejected"].includes(refund.status)) {
    refund.processedAt = new Date();
    refund.processedByRole = actorFromRequest(req).role;
    refund.processedBy = actorFromRequest(req).id;
  }
  await refund.save();

  const order = await Order.findById(refund.order);
  if (order && refund.status === "refunded") {
    order.paymentStatus = Number(refund.amount) < Number(order.totalPrice) ? "partially_refunded" : "refunded";
    order.status = order.paymentStatus === "refunded" ? "refunded" : order.status;
    await order.save();
    await PaymentTransaction.findOneAndUpdate({ order: order._id }, { status: order.paymentStatus });
    await createOrderHistory(order, order.status, { note: "Refund processed", actor: actorFromRequest(req) });
    await createNotification({ receiverRole: "user", receiver: order.user, title: "Refund processed", message: `Refund processed for order ${order.orderNumber}.`, type: "refund", data: { order: order._id, refund: refund._id } });
  }
  await createAuditLog(req, { action: "update_status", module: "refund", resource: refund._id, resourceModel: "Refund", after: refund });
  res.status(200).json({ success: true, message: "Refund updated", data: refund });
});
