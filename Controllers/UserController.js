const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const UserModel = require("../Models/User");
const { sanitizeDocument, sanitizeDocuments } = require("../utils/sanitize");

exports.register = tryTocatchFn(async (req, res, next) => {
  const { name, email, password, phoneNumber } = req.body;

  if (!name || !email || !password || !phoneNumber) {
    return next(new ErrorResponse("Name, email, password and phoneNumber are required", 400));
  }

  const exists = await UserModel.exists({ $or: [{ email }, { phoneNumber }] });
  if (exists) {
    return next(new ErrorResponse("User already exists with the same email or phone", 400));
  }

  const user = await UserModel.create({ name, email, phoneNumber, password });
  res.status(201).json({ success: true, status: 201, message: "User created successfully", data: sanitizeDocument(user) });
});

exports.signin = tryTocatchFn(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorResponse("Email and password are required", 400));
  }

  const user = await UserModel.findOne({ email }).select("+password");
  if (!user) {
    return next(new ErrorResponse("Invalid credentials", 400));
  }

  const verified = await user.verifyPassword(password);
  if (!verified) {
    return next(new ErrorResponse("Invalid credentials", 400));
  }

  const token = user.generateToken();
  res.status(200).json({ success: true, message: "User signed in successfully", token, data: sanitizeDocument(user) });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const users = await UserModel.find();
  res.status(200).json({ success: true, message: "Data found", data: sanitizeDocuments(users) });
});

exports.me = tryTocatchFn(async (req, res) => {
  res.status(200).json({ success: true, message: "Profile info", data: req.user });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const { name, email, phoneNumber } = req.body;

  if (!name || !email || !phoneNumber) {
    return next(new ErrorResponse("Name, email and phoneNumber are required", 400));
  }

  const exists = await UserModel.exists({
    _id: { $ne: req.user._id },
    $or: [{ email }, { phoneNumber }],
  });

  if (exists) {
    return next(new ErrorResponse("User already exists with the same email or phone", 400));
  }

  const user = await UserModel.findByIdAndUpdate(
    req.user._id,
    { name, email, phoneNumber },
    { new: true, runValidators: true }
  );

  res.status(200).json({ success: true, message: "Successfully updated", data: user });
});

exports.updatePassword = tryTocatchFn(async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return next(new ErrorResponse("Old password and new password are required", 400));
  }

  const user = await UserModel.findById(req.user._id).select("+password");
  if (!user) {
    return next(new ErrorResponse("User not found", 404));
  }

  const verified = await user.verifyPassword(oldPassword);
  if (!verified) {
    return next(new ErrorResponse("Previous password does not match", 400));
  }

  user.password = newPassword;
  await user.save();
  res.status(200).json({ success: true, message: "Password changed successfully" });
});

exports.assignRole = tryTocatchFn(async (req, res, next) => {
  const { role } = req.body;
  if (!role || role !== "user") {
    return next(new ErrorResponse("Only user role is supported for this model", 400));
  }

  const user = await UserModel.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) {
    return next(new ErrorResponse("User not found", 404));
  }

  res.status(200).json({ success: true, message: "Role assigned successfully", data: user });
});
