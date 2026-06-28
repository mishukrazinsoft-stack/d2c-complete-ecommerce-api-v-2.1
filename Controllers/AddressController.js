const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Address = require("../Models/Address");
const { createAuditLog } = require("../services/ecommerceService");

exports.create = tryTocatchFn(async (req, res) => {
  const address = await Address.create({ ...req.body, user: req.user._id });
  await createAuditLog(req, { action: "create", module: "address", resource: address._id, resourceModel: "Address", after: address });
  res.status(201).json({ success: true, message: "Address created", data: address });
});

exports.myAddresses = tryTocatchFn(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort("-isDefault -createdAt");
  res.status(200).json({ success: true, message: "Addresses found", data: addresses });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const addresses = await Address.find().populate("user", "name email phoneNumber").sort("-createdAt");
  res.status(200).json({ success: true, message: "Addresses found", data: addresses });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const query = req.admin ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const address = await Address.findOne(query);
  if (!address) return next(new ErrorResponse("Address not found", 404));
  res.status(200).json({ success: true, message: "Address found", data: address });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const query = req.admin ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const before = await Address.findOne(query);
  if (!before) return next(new ErrorResponse("Address not found", 404));
  const address = await Address.findOneAndUpdate(query, req.body, { new: true, runValidators: true });
  if (address.isDefault) await Address.updateMany({ user: address.user, type: address.type, _id: { $ne: address._id } }, { isDefault: false });
  await createAuditLog(req, { action: "update", module: "address", resource: address._id, resourceModel: "Address", before, after: address });
  res.status(200).json({ success: true, message: "Address updated", data: address });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const query = req.admin ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const address = await Address.findOneAndDelete(query);
  if (!address) return next(new ErrorResponse("Address not found", 404));
  await createAuditLog(req, { action: "delete", module: "address", resource: address._id, resourceModel: "Address", before: address });
  res.status(200).json({ success: true, message: "Address deleted", data: address });
});
