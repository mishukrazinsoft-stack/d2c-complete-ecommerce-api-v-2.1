const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Stock = require("../Models/Stock");
const Inventory = require("../Models/Inventory");

exports.create = tryTocatchFn(async (req, res, next) => {
  const { inventoryID, quantity } = req.body;

  if (!inventoryID || quantity === undefined) {
    return next(new ErrorResponse("inventoryID and quantity are required", 400));
  }

  const inventory = await Inventory.findById(inventoryID);
  if (!inventory) {
    return next(new ErrorResponse("Inventory not found", 404));
  }

  const stock = await Stock.create({ inventoryID, quantity });
  res.status(201).json({ success: true, data: stock, message: "Stock created" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const stocks = await Stock.find().populate("inventoryID");
  res.status(200).json({ success: true, message: "Data found", data: stocks });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const stock = await Stock.findById(req.params.stockId).populate("inventoryID");
  if (!stock) {
    return next(new ErrorResponse("No stock found with this info", 404));
  }
  res.status(200).json({ success: true, data: stock, message: "Stock found" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const { inventoryID, quantity } = req.body;
  const payload = {};
  if (inventoryID !== undefined) payload.inventoryID = inventoryID;
  if (quantity !== undefined) payload.quantity = quantity;

  const stock = await Stock.findByIdAndUpdate(req.params.stockId, payload, {
    new: true,
    runValidators: true,
  });

  if (!stock) {
    return next(new ErrorResponse("No stock found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: stock });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const stock = await Stock.findByIdAndDelete(req.params.stockId);
  if (!stock) {
    return next(new ErrorResponse("No stock found with this info", 404));
  }
  res.status(200).json({ success: true, message: "Deleted successfully", data: stock });
});
