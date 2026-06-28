const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Item = require("../Models/Item");

const buildDescription = (description, shortinfo) => {
  if (description && typeof description === "object") return description;
  return { shortinfo, description };
};

exports.create = tryTocatchFn(async (req, res, next) => {
  const { name, description, shortinfo, status, attributes, itemCategory } = req.body;

  if (!name) {
    return next(new ErrorResponse("name is required", 400));
  }

  const item = await Item.create({
    name,
    description: buildDescription(description, shortinfo),
    status,
    attributes,
    itemCategory,
  });

  res.status(201).json({ success: true, data: item, message: "Item created" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const items = await Item.find().populate("itemCategory", "name");
  res.status(200).json({ success: true, message: "Data found", data: items });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const item = await Item.findById(req.params.itemId).populate("itemCategory", "name");
  if (!item) {
    return next(new ErrorResponse("No item found with this info", 404));
  }
  res.status(200).json({ success: true, data: item, message: "Item found" });
});

exports.findByCategoryId = tryTocatchFn(async (req, res) => {
  const items = await Item.find({ itemCategory: req.params.id });
  res.status(200).json({ success: true, data: items, message: "Items found by category id" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const { name, description, shortinfo, status, attributes, itemCategory } = req.body;
  const payload = { name, status, attributes, itemCategory };

  if (description !== undefined || shortinfo !== undefined) {
    payload.description = buildDescription(description, shortinfo);
  }

  Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

  const item = await Item.findByIdAndUpdate(req.params.itemId, payload, {
    new: true,
    runValidators: true,
  });

  if (!item) {
    return next(new ErrorResponse("No item found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: item });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const item = await Item.findByIdAndDelete(req.params.itemId);
  if (!item) {
    return next(new ErrorResponse("No item found with this info", 404));
  }
  res.status(200).json({ success: true, message: "Deleted successfully", data: item });
});
