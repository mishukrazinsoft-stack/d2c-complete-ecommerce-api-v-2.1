const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Color = require("../Models/Color");

exports.create = tryTocatchFn(async (req, res, next) => {
  const { color, description } = req.body;
  if (!color) return next(new ErrorResponse("color is required", 400));
  const data = await Color.create({ color, description });
  res.status(201).json({ success: true, data, message: "Color created" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const data = await Color.find();
  res.status(200).json({ success: true, message: "Data found", data });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const data = await Color.findById(req.params.colorId);
  if (!data) return next(new ErrorResponse("No color found", 404));
  res.status(200).json({ success: true, data, message: "Color found" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const data = await Color.findByIdAndUpdate(req.params.colorId, req.body, { new: true, runValidators: true });
  if (!data) return next(new ErrorResponse("No color found", 404));
  res.status(200).json({ success: true, message: "Successfully updated", data });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const data = await Color.findByIdAndDelete(req.params.colorId);
  if (!data) return next(new ErrorResponse("No color found", 404));
  res.status(200).json({ success: true, message: "Deleted successfully", data });
});
