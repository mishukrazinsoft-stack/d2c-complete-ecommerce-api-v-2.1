const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const SellerModel = require("../Models/Seller");
const { sanitizeDocument, sanitizeDocuments } = require("../utils/sanitize");

exports.register = tryTocatchFn(async (req, res, next) => {
  const { name, email, password, phoneNumber } = req.body;

  if (!name || !email || !password || !phoneNumber) {
    return next(new ErrorResponse("Name, email, password and phoneNumber are required", 400));
  }

  const exists = await SellerModel.exists({ $or: [{ email }, { phoneNumber }] });
  if (exists) {
    return next(new ErrorResponse("Seller already exists with the same email or phone", 400));
  }

  const seller = await SellerModel.create({ name, email, phoneNumber, password });
  res.status(201).json({ success: true, status: 201, message: "Seller created successfully", data: sanitizeDocument(seller) });
});

exports.signin = tryTocatchFn(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorResponse("Email and password are required", 400));
  }

  const seller = await SellerModel.findOne({ email }).select("+password");
  if (!seller) {
    return next(new ErrorResponse("Invalid credentials", 400));
  }

  const verified = await seller.verifyPassword(password);
  if (!verified) {
    return next(new ErrorResponse("Invalid credentials", 400));
  }

  const token = seller.generateToken();
  res.status(200).json({ success: true, message: "Seller signed in successfully", token, data: sanitizeDocument(seller) });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const sellers = await SellerModel.find();
  res.status(200).json({ success: true, message: "Data found", data: sanitizeDocuments(sellers) });
});

exports.me = tryTocatchFn(async (req, res) => {
  res.status(200).json({ success: true, message: "Seller profile info", data: req.seller });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const targetSellerId = req.seller ? req.seller._id : req.params.id;
  const { name, email, phoneNumber } = req.body;

  if (!name || !email || !phoneNumber) {
    return next(new ErrorResponse("Name, email and phoneNumber are required", 400));
  }

  const exists = await SellerModel.exists({
    _id: { $ne: targetSellerId },
    $or: [{ email }, { phoneNumber }],
  });

  if (exists) {
    return next(new ErrorResponse("Seller already exists with the same email or phone", 400));
  }

  const seller = await SellerModel.findByIdAndUpdate(
    targetSellerId,
    { name, email, phoneNumber },
    { new: true, runValidators: true }
  );

  if (!seller) {
    return next(new ErrorResponse("Seller not found", 404));
  }

  res.status(200).json({ success: true, message: "Successfully updated", data: seller });
});

exports.updatePassword = tryTocatchFn(async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return next(new ErrorResponse("Old password and new password are required", 400));
  }

  const seller = await SellerModel.findById(req.seller._id).select("+password");
  if (!seller) {
    return next(new ErrorResponse("Seller not found", 404));
  }

  const verified = await seller.verifyPassword(oldPassword);
  if (!verified) {
    return next(new ErrorResponse("Previous password does not match", 400));
  }

  seller.password = newPassword;
  await seller.save();
  res.status(200).json({ success: true, message: "Password changed successfully" });
});
