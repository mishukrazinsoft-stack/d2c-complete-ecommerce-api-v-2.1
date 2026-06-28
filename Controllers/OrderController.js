const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Order = require("../Models/Order");
const Product = require("../Models/Product");

const calculatePrices = (orderItems, shippingPrice = 0, taxPrice = 0) => {
  const itemsPrice = orderItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  const totalPrice = itemsPrice + Number(shippingPrice || 0) + Number(taxPrice || 0);
  return { itemsPrice, totalPrice };
};

exports.create = tryTocatchFn(async (req, res, next) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    paymentDetails,
    itemsPrice,
    shippingPrice = 0,
    taxPrice = 0,
    totalPrice,
    brand,
    seller,
  } = req.body;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return next(new ErrorResponse("orderItems must contain at least one item", 400));
  }

  if (!paymentMethod) {
    return next(new ErrorResponse("paymentMethod is required", 400));
  }

  const normalizedItems = [];
  for (const item of orderItems) {
    const productId = item.product || item.productId;
    if (!productId || !item.quantity) {
      return next(new ErrorResponse("Each order item must have product/productId and quantity", 400));
    }

    const product = await Product.findById(productId);
    if (!product) {
      return next(new ErrorResponse(`Product not found: ${productId}`, 404));
    }

    normalizedItems.push({
      product: productId,
      quantity: Number(item.quantity),
      price: item.price !== undefined ? Number(item.price) : Number(product.discountPrice || product.price),
    });
  }

  const calculated = calculatePrices(normalizedItems, shippingPrice, taxPrice);

  const order = await Order.create({
    orderItems: normalizedItems,
    shippingAddress,
    paymentMethod,
    paymentDetails,
    itemsPrice: itemsPrice !== undefined ? itemsPrice : calculated.itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice: totalPrice !== undefined ? totalPrice : calculated.totalPrice,
    user: req.user._id,
    brand,
    seller,
  });

  res.status(201).json({ success: true, data: order, message: "Order created" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email phoneNumber")
    .populate("seller", "name email")
    .populate("brand", "name")
    .populate("orderItems.product", "name code price discountPrice")
    .populate("orderItems.variant", "sku name attributes price discountPrice");

  res.status(200).json({ success: true, message: "Data found", data: orders });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const order = await Order.findById(req.params.id)
    .populate("user", "name email phoneNumber")
    .populate("seller", "name email")
    .populate("brand", "name")
    .populate("orderItems.product", "name code price discountPrice")
    .populate("orderItems.variant", "sku name attributes price discountPrice");

  if (!order) {
    return next(new ErrorResponse("No order found with this info", 404));
  }

  res.status(200).json({ success: true, data: order, message: "Order found" });
});

exports.findMyOrders = tryTocatchFn(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate("orderItems.product", "name code price discountPrice")
    .populate("orderItems.variant", "sku name attributes price discountPrice");
  res.status(200).json({ success: true, data: orders, message: "Orders found" });
});

exports.findBySeller = tryTocatchFn(async (req, res) => {
  const orders = await Order.find({ seller: req.seller._id }).populate("orderItems.product", "name code price discountPrice")
    .populate("orderItems.variant", "sku name attributes price discountPrice");
  res.status(200).json({ success: true, data: orders, message: "Orders found" });
});

exports.findBySellerId = tryTocatchFn(async (req, res) => {
  const orders = await Order.find({ seller: req.params.id }).populate("orderItems.product", "name code price discountPrice")
    .populate("orderItems.variant", "sku name attributes price discountPrice");
  res.status(200).json({ success: true, data: orders, message: "Orders found" });
});

exports.findByBrandId = tryTocatchFn(async (req, res) => {
  const orders = await Order.find({ brand: req.params.id }).populate("orderItems.product", "name code price discountPrice")
    .populate("orderItems.variant", "sku name attributes price discountPrice");
  res.status(200).json({ success: true, data: orders, message: "Orders found with brand id" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const allowedFields = [
    "shippingAddress",
    "paymentMethod",
    "paymentDetails",
    "itemsPrice",
    "shippingPrice",
    "taxPrice",
    "totalPrice",
    "brand",
    "seller",
    "accepted",
    "deliveryStatus",
    "isPaid",
    "paidAt",
    "isDelivered",
    "deliveredAt",
    "status",
    "paymentStatus",
    "discountPrice",
    "couponCode",
    "shippingMethod",
    "billingAddress",
    "trackingNumber",
    "courierName",
    "expectedDeliveryDate",
    "notes",
  ];

  const payload = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  });

  if (req.body.orderItems) {
    payload.orderItems = req.body.orderItems.map((item) => ({
      product: item.product || item.productId,
      quantity: item.quantity,
      price: item.price,
    }));
  }

  const order = await Order.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  if (!order) {
    return next(new ErrorResponse("No order found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: order });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const order = await Order.findByIdAndDelete(req.params.id);

  if (!order) {
    return next(new ErrorResponse("No order found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Deleted successfully", data: order });
});
