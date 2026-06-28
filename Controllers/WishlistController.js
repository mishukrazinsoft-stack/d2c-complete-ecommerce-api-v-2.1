const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Wishlist = require("../Models/Wishlist");

const getOrCreate = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, items: [] });
  return wishlist;
};

exports.getMyWishlist = tryTocatchFn(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate("items.product", "name code image price discountPrice").populate("items.variant", "sku name price discountPrice images");
  res.status(200).json({ success: true, message: "Wishlist found", data: wishlist || { user: req.user._id, items: [] } });
});

exports.add = tryTocatchFn(async (req, res) => {
  const { product, productId, variant, variantId } = req.body;
  const wishlist = await getOrCreate(req.user._id);
  const productValue = product || productId;
  const variantValue = variant || variantId;
  const exists = wishlist.items.some((item) => String(item.product) === String(productValue) && String(item.variant || "") === String(variantValue || ""));
  if (!exists) wishlist.items.push({ product: productValue, variant: variantValue });
  await wishlist.save();
  res.status(200).json({ success: true, message: "Added to wishlist", data: wishlist });
});

exports.remove = tryTocatchFn(async (req, res, next) => {
  const wishlist = await getOrCreate(req.user._id);
  const item = wishlist.items.id(req.params.itemId);
  if (!item) return next(new ErrorResponse("Wishlist item not found", 404));
  wishlist.items.pull({ _id: req.params.itemId });
  await wishlist.save();
  res.status(200).json({ success: true, message: "Removed from wishlist", data: wishlist });
});

exports.clear = tryTocatchFn(async (req, res) => {
  const wishlist = await getOrCreate(req.user._id);
  wishlist.items = [];
  await wishlist.save();
  res.status(200).json({ success: true, message: "Wishlist cleared", data: wishlist });
});
