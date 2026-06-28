const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Cart = require("../Models/Cart");
const Address = require("../Models/Address");
const Order = require("../Models/Order");
const Coupon = require("../Models/Coupon");
const PaymentTransaction = require("../Models/PaymentTransaction");
const ShippingMethod = require("../Models/ShippingMethod");
const {
  actorFromRequest,
  calculateCouponDiscount,
  recalculateCart,
  reduceVariantStock,
  createOrderHistory,
  createNotification,
  createAuditLog,
  createInvoiceForOrder,
} = require("../services/ecommerceService");

const getAddressPayload = async (userId, addressId, fallback) => {
  if (addressId) {
    const address = await Address.findOne({ _id: addressId, user: userId });
    if (!address) throw new Error("Address not found");
    return address.toObject();
  }
  return fallback;
};

exports.summary = tryTocatchFn(async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || !cart.items.length) return next(new ErrorResponse("Cart is empty", 400));

    const shippingMethod = req.body.shippingMethodId ? await ShippingMethod.findById(req.body.shippingMethodId) : null;
    if (shippingMethod) cart.shippingPrice = cart.itemsPrice >= Number(shippingMethod.freeAboveAmount || 0) && shippingMethod.freeAboveAmount ? 0 : shippingMethod.charge;
    if (req.body.taxPrice !== undefined) cart.taxPrice = Number(req.body.taxPrice || 0);
    if (req.body.couponCode) cart.couponCode = req.body.couponCode;
    await recalculateCart(cart);
    await cart.save();

    res.status(200).json({ success: true, message: "Checkout summary", data: { cart, shippingMethod } });
  } catch (error) {
    return next(new ErrorResponse(error.message, 400));
  }
});

exports.placeOrder = tryTocatchFn(async (req, res, next) => {
  try {
    const {
      shippingAddressId,
      billingAddressId,
      shippingAddress,
      billingAddress,
      shippingMethodId,
      paymentMethod = "cash_on_delivery",
      paymentProvider = "manual",
      currency = "BDT",
      notes,
    } = req.body;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || !cart.items.length) return next(new ErrorResponse("Cart is empty", 400));

    const shippingPayload = await getAddressPayload(req.user._id, shippingAddressId, shippingAddress);
    if (!shippingPayload) return next(new ErrorResponse("Shipping address is required", 400));
    const billingPayload = await getAddressPayload(req.user._id, billingAddressId, billingAddress || shippingPayload);

    const shippingMethod = shippingMethodId ? await ShippingMethod.findById(shippingMethodId) : null;
    if (shippingMethod) cart.shippingPrice = cart.itemsPrice >= Number(shippingMethod.freeAboveAmount || 0) && shippingMethod.freeAboveAmount ? 0 : shippingMethod.charge;

    await recalculateCart(cart);
    const couponResult = await calculateCouponDiscount({ couponCode: cart.couponCode, userId: req.user._id, itemsPrice: cart.itemsPrice, shippingPrice: cart.shippingPrice, cartItems: cart.items });
    cart.discountPrice = couponResult.discountPrice;
    cart.shippingPrice = couponResult.shippingPrice;
    await recalculateCart(cart);

    const order = await Order.create({
      orderItems: cart.items.map((item) => item.toObject ? item.toObject() : item),
      user: req.user._id,
      shippingAddress: shippingPayload,
      billingAddress: billingPayload,
      shippingMethod: shippingMethod
        ? { id: shippingMethod._id, name: shippingMethod.name, code: shippingMethod.code, estimatedDays: shippingMethod.estimatedDays }
        : undefined,
      paymentMethod,
      paymentDetails: { provider: paymentProvider, status: "pending" },
      couponCode: cart.couponCode,
      itemsPrice: cart.itemsPrice,
      discountPrice: cart.discountPrice,
      shippingPrice: cart.shippingPrice,
      taxPrice: cart.taxPrice,
      totalPrice: cart.totalPrice,
      currency,
      status: "pending",
      paymentStatus: paymentMethod === "cash_on_delivery" ? "pending" : "pending",
      notes,
      seller: cart.items[0]?.seller,
    });

    for (const item of order.orderItems) {
      await reduceVariantStock({ variantId: item.variant, quantity: item.quantity, order: order._id, actor: actorFromRequest(req) });
    }

    const transaction = await PaymentTransaction.create({
      user: req.user._id,
      order: order._id,
      provider: paymentProvider,
      method: paymentMethod,
      amount: order.totalPrice,
      currency,
      status: paymentMethod === "cash_on_delivery" ? "pending" : "initiated",
    });

    if (couponResult.coupon) await Coupon.findByIdAndUpdate(couponResult.coupon._id, { $inc: { usedCount: 1 } });
    await createOrderHistory(order, "pending", { note: "Order placed from checkout", actor: actorFromRequest(req) });
    await createNotification({ receiverRole: "user", receiver: req.user._id, title: "Order placed", message: `Your order ${order.orderNumber} has been placed.`, type: "order", data: { order: order._id } });
    await createNotification({ receiverRole: "admin", title: "New order", message: `New order ${order.orderNumber} has been placed.`, type: "order", data: { order: order._id } });
    await createInvoiceForOrder(order);
    await createAuditLog(req, { action: "place_order", module: "checkout", resource: order._id, resourceModel: "Order", after: order });

    cart.items = [];
    cart.couponCode = undefined;
    cart.discountPrice = 0;
    await recalculateCart(cart);
    await cart.save();

    res.status(201).json({ success: true, message: "Order placed successfully", data: { order, transaction } });
  } catch (error) {
    return next(new ErrorResponse(error.message, 400));
  }
});
