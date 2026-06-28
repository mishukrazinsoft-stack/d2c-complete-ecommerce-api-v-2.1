const Coupon = require("../Models/Coupon");
const Product = require("../Models/Product");
const ProductVariant = require("../Models/ProductVariant");
const StockMovement = require("../Models/StockMovement");
const OrderStatusHistory = require("../Models/OrderStatusHistory");
const Notification = require("../Models/Notification");
const AuditLog = require("../Models/AuditLog");
const Invoice = require("../Models/Invoice");
const Review = require("../Models/Review");
const SellerWallet = require("../Models/SellerWallet");

const actorFromRequest = (req) => {
  if (req.admin) return { role: "admin", id: req.admin._id };
  if (req.seller) return { role: "seller", id: req.seller._id };
  if (req.user) return { role: "user", id: req.user._id };
  return { role: "system", id: undefined };
};

const publicProductFields = "name code price discountPrice image seller_id brand_id pCategory";

const calculateItemPrice = (product, variant) => {
  if (variant) return Number(variant.discountPrice || variant.price || 0);
  return Number(product.discountPrice || product.price || 0);
};

const buildCartItem = async ({ productId, variantId, quantity = 1 }) => {
  const product = await Product.findById(productId).select(publicProductFields);
  if (!product) throw new Error("Product not found");

  let variant = null;
  if (variantId) {
    variant = await ProductVariant.findById(variantId);
    if (!variant) throw new Error("Product variant not found");
    if (String(variant.product) !== String(product._id)) throw new Error("Variant does not belong to product");
    if (variant.status !== "active" && variant.status !== "out_of_stock") throw new Error("Product variant is not active");
    if (Number(variant.stock || 0) - Number(variant.reservedStock || 0) < Number(quantity)) {
      throw new Error(`Only ${Math.max(Number(variant.stock || 0) - Number(variant.reservedStock || 0), 0)} item(s) available for this variant`);
    }
  }

  const price = calculateItemPrice(product, variant);
  return {
    product: product._id,
    variant: variant ? variant._id : undefined,
    seller: variant?.seller || product.seller_id,
    sku: variant?.sku || product.code,
    name: variant?.name || product.name,
    image: variant?.images?.[0] || product.image?.featureImage,
    quantity: Number(quantity),
    price,
    total: price * Number(quantity),
  };
};

const calculateCouponDiscount = async ({ couponCode, userId, itemsPrice, shippingPrice = 0, cartItems = [] }) => {
  if (!couponCode) return { coupon: null, discountPrice: 0, shippingPrice };

  const coupon = await Coupon.findOne({ code: String(couponCode).toUpperCase(), active: true });
  if (!coupon) throw new Error("Invalid coupon code");

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) throw new Error("Coupon is not active yet");
  if (coupon.expiresAt && coupon.expiresAt < now) throw new Error("Coupon has expired");
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new Error("Coupon usage limit reached");
  if (coupon.minOrderAmount && Number(itemsPrice || 0) < coupon.minOrderAmount) {
    throw new Error(`Minimum order amount is ${coupon.minOrderAmount}`);
  }
  if (coupon.users?.length && !coupon.users.map(String).includes(String(userId))) {
    throw new Error("This coupon is not available for this user");
  }
  if (coupon.products?.length) {
    const productIds = cartItems.map((item) => String(item.product));
    const matchesProduct = coupon.products.map(String).some((id) => productIds.includes(id));
    if (!matchesProduct) throw new Error("Coupon is not applicable for these products");
  }

  let discountPrice = 0;
  let nextShippingPrice = Number(shippingPrice || 0);
  if (coupon.type === "percentage") {
    discountPrice = (Number(itemsPrice || 0) * Number(coupon.value || 0)) / 100;
    if (coupon.maxDiscountAmount) discountPrice = Math.min(discountPrice, coupon.maxDiscountAmount);
  }
  if (coupon.type === "fixed") {
    discountPrice = Math.min(Number(coupon.value || 0), Number(itemsPrice || 0));
  }
  if (coupon.type === "free_shipping") {
    nextShippingPrice = 0;
  }

  return { coupon, discountPrice, shippingPrice: nextShippingPrice };
};

const recalculateCart = async (cart) => {
  cart.items.forEach((item) => {
    item.total = Number(item.price || 0) * Number(item.quantity || 0);
  });
  cart.itemsPrice = cart.items.reduce((sum, item) => sum + Number(item.total || 0), 0);
  const couponResult = await calculateCouponDiscount({
    couponCode: cart.couponCode,
    userId: cart.user,
    itemsPrice: cart.itemsPrice,
    shippingPrice: cart.shippingPrice,
    cartItems: cart.items,
  }).catch(() => ({ coupon: null, discountPrice: 0, shippingPrice: cart.shippingPrice }));
  cart.discountPrice = couponResult.discountPrice;
  cart.shippingPrice = couponResult.shippingPrice;
  cart.totalPrice = Math.max(
    Number(cart.itemsPrice || 0) + Number(cart.shippingPrice || 0) + Number(cart.taxPrice || 0) - Number(cart.discountPrice || 0),
    0
  );
  return cart;
};

const createStockMovement = async ({ variant, product, order, returnRequest, direction, type, quantity, reason, note, actor = {} }) => {
  return StockMovement.create({
    product,
    variant: variant?._id || variant,
    sku: variant?.sku,
    order,
    returnRequest,
    direction,
    type,
    quantity,
    previousStock: variant?.stock ?? 0,
    newStock: variant?.stock ?? 0,
    reason,
    note,
    createdByRole: actor.role || "system",
    createdBy: actor.id,
  });
};

const reduceVariantStock = async ({ variantId, quantity, order, actor }) => {
  if (!variantId) return null;
  const variant = await ProductVariant.findById(variantId);
  if (!variant) throw new Error("Product variant not found during stock update");
  if (Number(variant.stock || 0) < Number(quantity)) {
    throw new Error(`Insufficient stock for SKU ${variant.sku}`);
  }
  const previousStock = variant.stock;
  variant.stock = Number(variant.stock || 0) - Number(quantity || 0);
  await variant.save();
  return StockMovement.create({
    product: variant.product,
    variant: variant._id,
    sku: variant.sku,
    order,
    direction: "out",
    type: "sale",
    quantity,
    previousStock,
    newStock: variant.stock,
    reason: "Order checkout",
    createdByRole: actor?.role || "system",
    createdBy: actor?.id,
  });
};

const restoreVariantStock = async ({ variantId, quantity, order, returnRequest, actor, type = "cancel" }) => {
  if (!variantId) return null;
  const variant = await ProductVariant.findById(variantId);
  if (!variant) return null;
  const previousStock = variant.stock;
  variant.stock = Number(variant.stock || 0) + Number(quantity || 0);
  await variant.save();
  return StockMovement.create({
    product: variant.product,
    variant: variant._id,
    sku: variant.sku,
    order,
    returnRequest,
    direction: type === "return" ? "return" : "in",
    type,
    quantity,
    previousStock,
    newStock: variant.stock,
    reason: type === "return" ? "Return received" : "Order cancelled/restored",
    createdByRole: actor?.role || "system",
    createdBy: actor?.id,
  });
};

const createOrderHistory = (order, toStatus, options = {}) => {
  return OrderStatusHistory.create({
    order: order._id || order,
    fromStatus: options.fromStatus,
    toStatus,
    note: options.note,
    changedByRole: options.actor?.role || "system",
    changedBy: options.actor?.id,
  });
};

const createNotification = ({ receiverRole, receiver, title, message, type = "general", data }) => {
  return Notification.create({ receiverRole, receiver, title, message, type, data });
};

const createAuditLog = (req, { action, module, resource, resourceModel, before, after, message }) => {
  const actor = actorFromRequest(req || {});
  return AuditLog.create({
    actorRole: actor.role,
    actor: actor.id,
    action,
    module,
    resource,
    resourceModel,
    before,
    after,
    ip: req?.ip,
    userAgent: req?.headers?.["user-agent"],
    message,
  });
};

const createInvoiceForOrder = async (order) => {
  const existing = await Invoice.findOne({ order: order._id });
  if (existing) return existing;
  return Invoice.create({
    invoiceNumber: `INV-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    order: order._id,
    user: order.user,
    items: order.orderItems.map((item) => ({
      product: item.product,
      variant: item.variant,
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      price: item.price,
      total: item.total,
    })),
    itemsPrice: order.itemsPrice,
    discountPrice: order.discountPrice,
    shippingPrice: order.shippingPrice,
    taxPrice: order.taxPrice,
    totalPrice: order.totalPrice,
    currency: order.currency,
    billingAddress: order.billingAddress,
    shippingAddress: order.shippingAddress,
    companyInfo: {
      name: process.env.COMPANY_NAME || "D2C Store",
      email: process.env.COMPANY_EMAIL || "support@example.com",
      phone: process.env.COMPANY_PHONE || "",
      address: process.env.COMPANY_ADDRESS || "",
      taxId: process.env.COMPANY_TAX_ID || "",
    },
  });
};

const recalculateProductRating = async (productId) => {
  const result = await Review.aggregate([
    { $match: { product: productId, status: "approved" } },
    { $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const stats = result[0] || { avg: 0, count: 0 };
  await Product.findByIdAndUpdate(productId, {
    ratingsAverage: stats.count ? stats.avg : 4.5,
    ratingsQuantity: stats.count,
  });
};

const creditSellerWalletFromOrder = async (order) => {
  const sellerTotals = new Map();
  order.orderItems.forEach((item) => {
    if (!item.seller) return;
    const sellerId = String(item.seller);
    sellerTotals.set(sellerId, (sellerTotals.get(sellerId) || 0) + Number(item.total || 0));
  });

  const commissionRate = Number(process.env.SELLER_COMMISSION_RATE || 0);
  for (const [sellerId, gross] of sellerTotals.entries()) {
    const net = Math.max(gross - (gross * commissionRate) / 100, 0);
    await SellerWallet.findOneAndUpdate(
      { seller: sellerId },
      { $inc: { pendingBalance: net, lifetimeEarnings: net } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
};

module.exports = {
  actorFromRequest,
  buildCartItem,
  calculateCouponDiscount,
  recalculateCart,
  createStockMovement,
  reduceVariantStock,
  restoreVariantStock,
  createOrderHistory,
  createNotification,
  createAuditLog,
  createInvoiceForOrder,
  recalculateProductRating,
  creditSellerWalletFromOrder,
};
