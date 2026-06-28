const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const Client = require("../Models/Client");

exports.create = tryTocatchFn(async (req, res, next) => {
  const { name, email, message, subject, phoneNumber } = req.body;

  if (!name || !email || !message) {
    return next(new ErrorResponse("name, email and message are required", 400));
  }

  const client = await Client.create({ name, email, message, subject, phoneNumber });
  res.status(201).json({ success: true, data: client, message: "Client created" });
});

exports.step = tryTocatchFn(async (req, res, next) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return next(new ErrorResponse("name and email are required", 400));
  }

  const client = await Client.create(req.body);
  res.status(201).json({ success: true, data: client, message: "Thank you for your email" });
});

exports.sendMessage = tryTocatchFn(async (req, res, next) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return next(new ErrorResponse("name and email are required", 400));
  }

  const client = await Client.create(req.body);
  res.status(201).json({ success: true, data: client, message: "Message sent" });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const clients = await Client.find();
  res.status(200).json({ success: true, message: "Data found", data: clients });
});

exports.findOne = tryTocatchFn(async (req, res, next) => {
  const client = await Client.findById(req.params.clientId);
  if (!client) {
    return next(new ErrorResponse("No client found", 404));
  }
  res.status(200).json({ success: true, data: client, message: "Client found" });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const client = await Client.findByIdAndUpdate(req.params.clientId, req.body, {
    new: true,
    runValidators: true,
  });

  if (!client) {
    return next(new ErrorResponse("No client found", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: client });
});

exports.delete = tryTocatchFn(async (req, res, next) => {
  const client = await Client.findByIdAndDelete(req.params.clientId);
  if (!client) {
    return next(new ErrorResponse("No client found", 404));
  }
  res.status(200).json({ success: true, message: "Deleted successfully", data: client });
});
