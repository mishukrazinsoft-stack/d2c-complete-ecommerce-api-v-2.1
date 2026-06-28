const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Order = require("../Models/Order");
const OrderStatusHistory = require("../Models/OrderStatusHistory");
const { actorFromRequest, createOrderHistory, createNotification, createAuditLog, restoreVariantStock } = require("../services/ecommerceService");

exports.histories = tryTocatchFn(async (req, res) => {
  const histories = await OrderStatusHistory.find({ order: req.params.orderId }).sort("createdAt");
  res.status(200).json({ success: true, message: "Order status history found", data: histories });
});

exports.updateStatus = tryTocatchFn(async (req, res, next) => {
  const { status, note, trackingNumber, courierName, expectedDeliveryDate } = req.body;
  const order = await Order.findById(req.params.orderId);
  if (!order) return next(new ErrorResponse("Order not found", 404));
  if (!status) return next(new ErrorResponse("status is required", 400));
  const fromStatus = order.status;
  order.status = status;
  if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
  if (courierName !== undefined) order.courierName = courierName;
  if (expectedDeliveryDate !== undefined) order.expectedDeliveryDate = expectedDeliveryDate;
  if (status === "delivered") {
    order.isDelivered = true;
    order.deliveredAt = new Date();
    order.deliveryStatus = true;
  }
  if (status === "cancelled") {
    order.cancellation = { reason: note, cancelledByRole: actorFromRequest(req).role, cancelledBy: actorFromRequest(req).id, cancelledAt: new Date() };
    for (const item of order.orderItems) {
      await restoreVariantStock({ variantId: item.variant, quantity: item.quantity, order: order._id, actor: actorFromRequest(req), type: "cancel" });
    }
  }
  await order.save();
  await createOrderHistory(order, status, { fromStatus, note, actor: actorFromRequest(req) });
  await createNotification({ receiverRole: "user", receiver: order.user, title: "Order updated", message: `Order ${order.orderNumber} status changed to ${status}.`, type: "order", data: { order: order._id } });
  await createAuditLog(req, { action: "update_status", module: "order", resource: order._id, resourceModel: "Order", after: order, message: note });
  res.status(200).json({ success: true, message: "Order status updated", data: order });
});
