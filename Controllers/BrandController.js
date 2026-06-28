const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Brand = require("../Models/Brand");

exports.create = tryTocatchFn(async (req, res, next) => {
  const { name, description, status, address, area, image } = req.body;

  if (!name) {
    return next(new ErrorResponse("name is required", 400));
  }

  const brand = await Brand.create({
    name,
    description,
    status,
    address,
    area,
    image,
    seller_id: req.seller?._id,
  });

  res.status(201).json({ success: true, data: brand, message: "Brand created" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const brands = await Brand.find().populate("seller_id", "name email");
  res.status(200).json({ success: true, message: "Data found", data: brands });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const brand = await Brand.findById(req.params.brandId).populate("seller_id", "name email");
  if (!brand) {
    return next(new ErrorResponse("No brand found with this info", 404));
  }
  res.status(200).json({ success: true, data: brand, message: "Brand found" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const { name, description, status, address, area, image } = req.body;
  const payload = { name, description, status, address, area, image };
  Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

  const brand = await Brand.findByIdAndUpdate(req.params.brandId, payload, {
    new: true,
    runValidators: true,
  });

  if (!brand) {
    return next(new ErrorResponse("No brand found with this info", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: brand });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const brand = await Brand.findByIdAndDelete(req.params.brandId);
  if (!brand) {
    return next(new ErrorResponse("No brand found with this info", 404));
  }
  res.status(200).json({ success: true, message: "Deleted successfully", data: brand });
});
