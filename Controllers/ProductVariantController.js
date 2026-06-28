const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const ProductVariant = require("../Models/ProductVariant");
const { actorFromRequest, createStockMovement, createAuditLog } = require("../services/ecommerceService");

exports.create = tryTocatchFn(async (req, res) => {
  const payload = { ...req.body };
  if (req.seller) payload.seller = req.seller._id;
  const variant = await ProductVariant.create(payload);
  await createStockMovement({ variant, product: variant.product, direction: "in", type: "initial", quantity: variant.stock, reason: "Initial variant stock", actor: actorFromRequest(req) });
  await createAuditLog(req, { action: "create", module: "product_variant", resource: variant._id, resourceModel: "ProductVariant", after: variant });
  res.status(201).json({ success: true, message: "Product variant created", data: variant });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const filter = {};
  if (req.query.product) filter.product = req.query.product;
  if (req.query.seller) filter.seller = req.query.seller;
  if (req.seller) filter.seller = req.seller._id;
  const variants = await ProductVariant.find(filter).populate("product", "name code").populate("seller", "name email").sort("-createdAt");
  res.status(200).json({ success: true, message: "Product variants found", data: variants });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const variant = await ProductVariant.findById(req.params.id).populate("product", "name code image").populate("seller", "name email");
  if (!variant) return next(new ErrorResponse("Product variant not found", 404));
  res.status(200).json({ success: true, message: "Product variant found", data: variant });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const filter = req.seller ? { _id: req.params.id, seller: req.seller._id } : { _id: req.params.id };
  const before = await ProductVariant.findOne(filter);
  if (!before) return next(new ErrorResponse("Product variant not found", 404));
  const variant = await ProductVariant.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
  await createAuditLog(req, { action: "update", module: "product_variant", resource: variant._id, resourceModel: "ProductVariant", before, after: variant });
  res.status(200).json({ success: true, message: "Product variant updated", data: variant });
});

exports.adjustStock = tryTocatchFn(async (req, res, next) => {
  const { quantity, type = "manual_adjustment", reason, direction = "adjust" } = req.body;
  const filter = req.seller ? { _id: req.params.id, seller: req.seller._id } : { _id: req.params.id };
  const variant = await ProductVariant.findOne(filter);
  if (!variant) return next(new ErrorResponse("Product variant not found", 404));
  const previousStock = variant.stock;
  variant.stock = Math.max(Number(variant.stock || 0) + Number(quantity || 0), 0);
  await variant.save();
  await createStockMovement({ variant: { ...variant.toObject(), stock: variant.stock, _id: variant._id, sku: variant.sku }, product: variant.product, direction, type, quantity: Math.abs(Number(quantity || 0)), reason, actor: actorFromRequest(req) });
  res.status(200).json({ success: true, message: "Variant stock adjusted", data: { previousStock, currentStock: variant.stock, variant } });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const filter = req.seller ? { _id: req.params.id, seller: req.seller._id } : { _id: req.params.id };
  const variant = await ProductVariant.findOneAndDelete(filter);
  if (!variant) return next(new ErrorResponse("Product variant not found", 404));
  await createAuditLog(req, { action: "delete", module: "product_variant", resource: variant._id, resourceModel: "ProductVariant", before: variant });
  res.status(200).json({ success: true, message: "Product variant deleted", data: variant });
});
