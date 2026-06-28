const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Cart = require("../Models/Cart");
const { buildCartItem, calculateCouponDiscount, recalculateCart, createAuditLog } = require("../services/ecommerceService");

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

const populateCart = (query) => query.populate("items.product", "name code price discountPrice image").populate("items.variant", "sku name attributes price discountPrice stock reservedStock images status");

exports.getMyCart = tryTocatchFn(async (req, res) => {
  const cart = await populateCart(Cart.findOne({ user: req.user._id }));
  res.status(200).json({ success: true, message: "Cart found", data: cart || { user: req.user._id, items: [] } });
});

exports.addItem = tryTocatchFn(async (req, res, next) => {
  try {
    const { productId, product, variantId, variant, quantity = 1 } = req.body;
    const cartItem = await buildCartItem({ productId: productId || product, variantId: variantId || variant, quantity });
    const cart = await getOrCreateCart(req.user._id);
    const existing = cart.items.find((item) => String(item.product) === String(cartItem.product) && String(item.variant || "") === String(cartItem.variant || ""));
    if (existing) {
      existing.quantity = Number(existing.quantity || 0) + Number(quantity || 1);
      existing.total = existing.quantity * existing.price;
    } else {
      cart.items.push(cartItem);
    }
    await recalculateCart(cart);
    await cart.save();
    await createAuditLog(req, { action: "add_item", module: "cart", resource: cart._id, resourceModel: "Cart", after: cart });
    res.status(200).json({ success: true, message: "Item added to cart", data: cart });
  } catch (error) {
    return next(new ErrorResponse(error.message, 400));
  }
});

exports.updateItem = tryTocatchFn(async (req, res, next) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new ErrorResponse("Cart item not found", 404));
  if (Number(quantity) <= 0) return next(new ErrorResponse("Quantity must be greater than 0", 400));
  item.quantity = Number(quantity);
  item.total = item.price * item.quantity;
  await recalculateCart(cart);
  await cart.save();
  res.status(200).json({ success: true, message: "Cart item updated", data: cart });
});

exports.removeItem = tryTocatchFn(async (req, res, next) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new ErrorResponse("Cart item not found", 404));
  cart.items.pull({ _id: req.params.itemId });
  await recalculateCart(cart);
  await cart.save();
  res.status(200).json({ success: true, message: "Cart item removed", data: cart });
});

exports.applyCoupon = tryTocatchFn(async (req, res, next) => {
  try {
    const { couponCode } = req.body;
    const cart = await getOrCreateCart(req.user._id);
    if (!cart.items.length) return next(new ErrorResponse("Cart is empty", 400));
    const result = await calculateCouponDiscount({ couponCode, userId: req.user._id, itemsPrice: cart.itemsPrice, shippingPrice: cart.shippingPrice, cartItems: cart.items });
    cart.couponCode = result.coupon.code;
    cart.discountPrice = result.discountPrice;
    cart.shippingPrice = result.shippingPrice;
    await recalculateCart(cart);
    await cart.save();
    res.status(200).json({ success: true, message: "Coupon applied", data: cart });
  } catch (error) {
    return next(new ErrorResponse(error.message, 400));
  }
});

exports.removeCoupon = tryTocatchFn(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.couponCode = undefined;
  cart.discountPrice = 0;
  await recalculateCart(cart);
  await cart.save();
  res.status(200).json({ success: true, message: "Coupon removed", data: cart });
});

exports.clearCart = tryTocatchFn(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.couponCode = undefined;
  cart.discountPrice = 0;
  await recalculateCart(cart);
  await cart.save();
  res.status(200).json({ success: true, message: "Cart cleared", data: cart });
});
