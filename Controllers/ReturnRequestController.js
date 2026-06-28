const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const ReturnRequest = require("../Models/ReturnRequest");
const Order = require("../Models/Order");
const { actorFromRequest, createOrderHistory, restoreVariantStock, createNotification, createAuditLog } = require("../services/ecommerceService");

exports.create = tryTocatchFn(async (req, res, next) => {
  const { order, items, reason, pickupAddress, images } = req.body;
  const orderDoc = await Order.findOne({ _id: order, user: req.user._id });
  if (!orderDoc) return next(new ErrorResponse("Order not found", 404));
  if (!["delivered", "return_requested"].includes(orderDoc.status)) return next(new ErrorResponse("Return can be requested only after delivery", 400));
  const returnRequest = await ReturnRequest.create({ order, items, reason, pickupAddress, images, user: req.user._id });
  const fromStatus = orderDoc.status;
  orderDoc.status = "return_requested";
  await orderDoc.save();
  await createOrderHistory(orderDoc, "return_requested", { fromStatus, note: reason, actor: actorFromRequest(req) });
  await createNotification({ receiverRole: "admin", title: "Return requested", message: `Return requested for order ${orderDoc.orderNumber}.`, type: "return", data: { order: orderDoc._id, returnRequest: returnRequest._id } });
  await createAuditLog(req, { action: "create", module: "return_request", resource: returnRequest._id, resourceModel: "ReturnRequest", after: returnRequest });
  res.status(201).json({ success: true, message: "Return request created", data: returnRequest });
});

exports.myReturns = tryTocatchFn(async (req, res) => {
  const returns = await ReturnRequest.find({ user: req.user._id }).populate("order", "orderNumber totalPrice status").sort("-createdAt");
  res.status(200).json({ success: true, message: "Return requests found", data: returns });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const returns = await ReturnRequest.find(filter).populate("order", "orderNumber totalPrice status").populate("user", "name email").sort("-createdAt");
  res.status(200).json({ success: true, message: "Return requests found", data: returns });
});

exports.updateStatus = tryTocatchFn(async (req, res, next) => {
  const { status, adminNote } = req.body;
  const returnRequest = await ReturnRequest.findById(req.params.id);
  if (!returnRequest) return next(new ErrorResponse("Return request not found", 404));
  returnRequest.status = status || returnRequest.status;
  returnRequest.adminNote = adminNote || returnRequest.adminNote;
  await returnRequest.save();

  const order = await Order.findById(returnRequest.order);
  if (order && status === "received") {
    for (const item of returnRequest.items) {
      await restoreVariantStock({ variantId: item.variant, quantity: item.quantity, order: order._id, returnRequest: returnRequest._id, actor: actorFromRequest(req), type: "return" });
    }
    order.status = "returned";
    await order.save();
    await createOrderHistory(order, "returned", { note: "Returned items received", actor: actorFromRequest(req) });
  }
  if (order) {
    await createNotification({ receiverRole: "user", receiver: order.user, title: "Return updated", message: `Return request is now ${returnRequest.status}.`, type: "return", data: { order: order._id, returnRequest: returnRequest._id } });
  }
  await createAuditLog(req, { action: "update_status", module: "return_request", resource: returnRequest._id, resourceModel: "ReturnRequest", after: returnRequest });
  res.status(200).json({ success: true, message: "Return request updated", data: returnRequest });
});
