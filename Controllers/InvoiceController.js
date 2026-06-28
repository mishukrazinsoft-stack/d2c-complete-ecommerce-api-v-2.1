const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Invoice = require("../Models/Invoice");
const Order = require("../Models/Order");
const { createInvoiceForOrder } = require("../services/ecommerceService");

exports.createForOrder = tryTocatchFn(async (req, res, next) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return next(new ErrorResponse("Order not found", 404));
  const invoice = await createInvoiceForOrder(order);
  res.status(201).json({ success: true, message: "Invoice ready", data: invoice });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const filter = req.user ? { user: req.user._id } : {};
  const invoices = await Invoice.find(filter).populate("order", "orderNumber status paymentStatus").populate("user", "name email").sort("-createdAt");
  res.status(200).json({ success: true, message: "Invoices found", data: invoices });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const filter = req.user ? { _id: req.params.id, user: req.user._id } : { _id: req.params.id };
  const invoice = await Invoice.findOne(filter).populate("order", "orderNumber status paymentStatus").populate("user", "name email phoneNumber");
  if (!invoice) return next(new ErrorResponse("Invoice not found", 404));
  res.status(200).json({ success: true, message: "Invoice found", data: invoice });
});
