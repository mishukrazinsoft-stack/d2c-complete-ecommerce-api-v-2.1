const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Inventory = require("../Models/Inventory");
const Item = require("../Models/Item");

const getAttributeCombinations = (attributes = {}) => {
  const keys = Object.keys(attributes).filter((key) => Array.isArray(attributes[key]) && attributes[key].length);
  if (!keys.length) return [];

  return keys.reduce((acc, key) => {
    const values = attributes[key];
    if (!acc.length) {
      return values.map((value) => ({ [key]: value }));
    }

    const next = [];
    acc.forEach((combo) => {
      values.forEach((value) => {
        next.push({ ...combo, [key]: value });
      });
    });
    return next;
  }, []);
};

exports.create = tryTocatchFn(async (req, res, next) => {
  const { sku, itemId, attributes } = req.body;

  if (!sku || !itemId) {
    return next(new ErrorResponse("sku and itemId are required", 400));
  }

  const item = await Item.findById(itemId);
  if (!item) {
    return next(new ErrorResponse("Item not found", 404));
  }

  const inventory = await Inventory.create({ sku, itemId, attributes });
  res.status(201).json({ success: true, data: inventory, message: "Inventory created" });
});

exports.itration = tryTocatchFn(async (req, res, next) => {
  const { itemId } = req.body;

  if (!itemId) {
    return next(new ErrorResponse("itemId is required", 400));
  }

  const item = await Item.findById(itemId);
  if (!item) {
    return next(new ErrorResponse("Item not found", 404));
  }

  const combinations = getAttributeCombinations(item.attributes);
  const timestamp = Date.now();
  const inventory = combinations.map((attributes, index) => ({
    sku: `sku-${itemId}-${index}-${timestamp}`,
    attributes,
    itemId,
  }));

  const data = inventory.length ? await Inventory.insertMany(inventory, { ordered: true }) : [];
  res.status(201).json({ success: true, data, length: data.length, message: "Inventory list created" });
});

exports.itrationwithforeach = exports.itration;

exports.findAll = tryTocatchFn(async (req, res) => {
  const inventories = await Inventory.find().populate("itemId", "name attributes");
  res.status(200).json({ success: true, message: "Data found", data: inventories });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const inventory = await Inventory.findById(req.params.productIvId).populate("itemId", "name attributes");
  if (!inventory) {
    return next(new ErrorResponse("No inventory found with this info", 404));
  }
  res.status(200).json({ success: true, data: inventory, message: "Inventory found" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const { sku, itemId, attributes } = req.body;

  const payload = {};
  if (sku !== undefined) payload.sku = sku;
  if (itemId !== undefined) payload.itemId = itemId;
  if (attributes !== undefined) payload.attributes = attributes;

  const inventory = await Inventory.findByIdAndUpdate(req.params.productIvId, payload, {
    new: true,
    runValidators: true,
  });

  if (!inventory) {
    return next(new ErrorResponse("No inventory found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: inventory });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const inventory = await Inventory.findByIdAndDelete(req.params.productIvId);

  if (!inventory) {
    return next(new ErrorResponse("No inventory found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Deleted successfully", data: inventory });
});
