const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Size = require("../Models/Size");

exports.create = tryTocatchFn(async (req, res, next) => {
  const { size, description } = req.body;
  if (!size) return next(new ErrorResponse("size is required", 400));
  const data = await Size.create({ size, description });
  res.status(201).json({ success: true, data, message: "Size created" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const data = await Size.find();
  res.status(200).json({ success: true, message: "Data found", data });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const data = await Size.findById(req.params.sizeId);
  if (!data) return next(new ErrorResponse("No size found", 404));
  res.status(200).json({ success: true, data, message: "Size found" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const data = await Size.findByIdAndUpdate(req.params.sizeId, req.body, { new: true, runValidators: true });
  if (!data) return next(new ErrorResponse("No size found", 404));
  res.status(200).json({ success: true, message: "Successfully updated", data });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const data = await Size.findByIdAndDelete(req.params.sizeId);
  if (!data) return next(new ErrorResponse("No size found", 404));
  res.status(200).json({ success: true, message: "Deleted successfully", data });
});
