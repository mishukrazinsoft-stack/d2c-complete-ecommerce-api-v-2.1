const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Order = require("../Models/Order");
const PaymentTransaction = require("../Models/PaymentTransaction");
const { actorFromRequest, createOrderHistory, createNotification, createAuditLog, creditSellerWalletFromOrder } = require("../services/ecommerceService");

const ensureOrderAccess = (req, order) => {
  if (req.user && String(order.user) !== String(req.user._id)) return false;
  return true;
};

exports.createTransaction = tryTocatchFn(async (req, res, next) => {
  const { orderId, provider = "manual", method, gatewayTransactionId, rawResponse } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return next(new ErrorResponse("Order not found", 404));
  if (!ensureOrderAccess(req, order)) return next(new ErrorResponse("You cannot access this order", 403));
  const transaction = await PaymentTransaction.create({
    user: order.user,
    order: order._id,
    provider,
    method: method || order.paymentMethod,
    gatewayTransactionId,
    amount: order.totalPrice,
    currency: order.currency,
    status: "initiated",
    rawResponse,
  });
  res.status(201).json({ success: true, message: "Payment transaction created", data: transaction });
});

exports.verify = tryTocatchFn(async (req, res, next) => {
  const { transactionId, status = "paid", gatewayTransactionId, rawResponse, failedReason } = req.body;
  const transaction = await PaymentTransaction.findById(transactionId);
  if (!transaction) return next(new ErrorResponse("Payment transaction not found", 404));
  const order = await Order.findById(transaction.order).populate("orderItems.product", "name");
  if (!order) return next(new ErrorResponse("Order not found", 404));
  if (!ensureOrderAccess(req, order)) return next(new ErrorResponse("You cannot access this order", 403));

  transaction.status = status;
  transaction.gatewayTransactionId = gatewayTransactionId || transaction.gatewayTransactionId;
  transaction.rawResponse = rawResponse || transaction.rawResponse;
  transaction.failedReason = failedReason;
  if (status === "paid") transaction.paidAt = new Date();
  await transaction.save();

  const fromStatus = order.status;
  if (status === "paid") {
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentStatus = "paid";
    order.status = order.status === "pending" ? "confirmed" : order.status;
    await creditSellerWalletFromOrder(order);
    await createNotification({ receiverRole: "user", receiver: order.user, title: "Payment successful", message: `Payment received for order ${order.orderNumber}.`, type: "payment", data: { order: order._id, transaction: transaction._id } });
  }
  if (status === "failed") {
    order.paymentStatus = "failed";
    order.status = "failed";
  }
  await order.save();
  await createOrderHistory(order, order.status, { fromStatus, note: `Payment status changed to ${status}`, actor: actorFromRequest(req) });
  await createAuditLog(req, { action: "verify", module: "payment", resource: transaction._id, resourceModel: "PaymentTransaction", after: transaction });
  res.status(200).json({ success: true, message: "Payment verified", data: { transaction, order } });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const filter = {};
  if (req.user) filter.user = req.user._id;
  const transactions = await PaymentTransaction.find(filter).populate("order", "orderNumber totalPrice status paymentStatus").sort("-createdAt");
  res.status(200).json({ success: true, message: "Payment transactions found", data: transactions });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const filter = req.user ? { _id: req.params.id, user: req.user._id } : { _id: req.params.id };
  const transaction = await PaymentTransaction.findOne(filter).populate("order", "orderNumber totalPrice status paymentStatus");
  if (!transaction) return next(new ErrorResponse("Payment transaction not found", 404));
  res.status(200).json({ success: true, message: "Payment transaction found", data: transaction });
});
