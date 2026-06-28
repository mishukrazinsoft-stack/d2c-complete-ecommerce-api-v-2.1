const tryTocatchFn = require("../middleware/tryToCatchFn");
const StockMovement = require("../Models/StockMovement");

exports.findAll = tryTocatchFn(async (req, res) => {
  const filter = {};
  if (req.query.product) filter.product = req.query.product;
  if (req.query.variant) filter.variant = req.query.variant;
  if (req.query.order) filter.order = req.query.order;
  const movements = await StockMovement.find(filter).populate("product", "name code").populate("variant", "sku name").populate("order", "orderNumber").sort("-createdAt");
  res.status(200).json({ success: true, message: "Stock movements found", data: movements });
});
