const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const ShippingZone = require("../Models/ShippingZone");
const ShippingMethod = require("../Models/ShippingMethod");

exports.createZone = tryTocatchFn(async (req, res) => {
  const zone = await ShippingZone.create(req.body);
  res.status(201).json({ success: true, message: "Shipping zone created", data: zone });
});

exports.zones = tryTocatchFn(async (req, res) => {
  const zones = await ShippingZone.find().sort("-createdAt");
  res.status(200).json({ success: true, message: "Shipping zones found", data: zones });
});

exports.createMethod = tryTocatchFn(async (req, res) => {
  const method = await ShippingMethod.create(req.body);
  res.status(201).json({ success: true, message: "Shipping method created", data: method });
});

exports.methods = tryTocatchFn(async (req, res) => {
  const methods = await ShippingMethod.find({ active: true }).populate("zone", "name countries cities areas").sort("charge");
  res.status(200).json({ success: true, message: "Shipping methods found", data: methods });
});

exports.updateMethod = tryTocatchFn(async (req, res, next) => {
  const method = await ShippingMethod.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!method) return next(new ErrorResponse("Shipping method not found", 404));
  res.status(200).json({ success: true, message: "Shipping method updated", data: method });
});
