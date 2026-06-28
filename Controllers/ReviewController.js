const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Review = require("../Models/Review");
const Order = require("../Models/Order");
const { recalculateProductRating, createAuditLog } = require("../services/ecommerceService");

exports.create = tryTocatchFn(async (req, res, next) => {
  const { product, order, rating, comment, images } = req.body;
  if (order) {
    const orderDoc = await Order.findOne({ _id: order, user: req.user._id, status: "delivered", "orderItems.product": product });
    if (!orderDoc) return next(new ErrorResponse("Only delivered purchased products can be reviewed", 400));
  }
  const review = await Review.create({ product, order, rating, comment, images, user: req.user._id });
  await recalculateProductRating(review.product);
  await createAuditLog(req, { action: "create", module: "review", resource: review._id, resourceModel: "Review", after: review });
  res.status(201).json({ success: true, message: "Review submitted", data: review });
});

exports.productReviews = tryTocatchFn(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, status: "approved" }).populate("user", "name avatar").sort("-createdAt");
  res.status(200).json({ success: true, message: "Reviews found", data: reviews });
});

exports.myReviews = tryTocatchFn(async (req, res) => {
  const reviews = await Review.find({ user: req.user._id }).populate("product", "name image").sort("-createdAt");
  res.status(200).json({ success: true, message: "My reviews found", data: reviews });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const reviews = await Review.find().populate("user", "name email").populate("product", "name code").sort("-createdAt");
  res.status(200).json({ success: true, message: "Reviews found", data: reviews });
});

exports.updateStatus = tryTocatchFn(async (req, res, next) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (!review) return next(new ErrorResponse("Review not found", 404));
  await recalculateProductRating(review.product);
  res.status(200).json({ success: true, message: "Review status updated", data: review });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const filter = req.admin ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const review = await Review.findOneAndDelete(filter);
  if (!review) return next(new ErrorResponse("Review not found", 404));
  await recalculateProductRating(review.product);
  res.status(200).json({ success: true, message: "Review deleted", data: review });
});
