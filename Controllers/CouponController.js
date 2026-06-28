const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Coupon = require("../Models/Coupon");
const { calculateCouponDiscount, createAuditLog } = require("../services/ecommerceService");

exports.create = tryTocatchFn(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  await createAuditLog(req, { action: "create", module: "coupon", resource: coupon._id, resourceModel: "Coupon", after: coupon });
  res.status(201).json({ success: true, message: "Coupon created", data: coupon });
});

exports.validate = tryTocatchFn(async (req, res, next) => {
  try {
    const result = await calculateCouponDiscount({ couponCode: req.body.couponCode, userId: req.user?._id, itemsPrice: req.body.itemsPrice, shippingPrice: req.body.shippingPrice, cartItems: req.body.cartItems || [] });
    res.status(200).json({ success: true, message: "Coupon valid", data: { coupon: result.coupon, discountPrice: result.discountPrice, shippingPrice: result.shippingPrice } });
  } catch (error) {
    return next(new ErrorResponse(error.message, 400));
  }
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const coupons = await Coupon.find().sort("-createdAt");
  res.status(200).json({ success: true, message: "Coupons found", data: coupons });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new ErrorResponse("Coupon not found", 404));
  res.status(200).json({ success: true, message: "Coupon found", data: coupon });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const before = await Coupon.findById(req.params.id);
  if (!before) return next(new ErrorResponse("Coupon not found", 404));
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  await createAuditLog(req, { action: "update", module: "coupon", resource: coupon._id, resourceModel: "Coupon", before, after: coupon });
  res.status(200).json({ success: true, message: "Coupon updated", data: coupon });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) return next(new ErrorResponse("Coupon not found", 404));
  await createAuditLog(req, { action: "delete", module: "coupon", resource: coupon._id, resourceModel: "Coupon", before: coupon });
  res.status(200).json({ success: true, message: "Coupon deleted", data: coupon });
});
