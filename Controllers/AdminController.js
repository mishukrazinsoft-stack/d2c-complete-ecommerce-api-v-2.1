const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const AdminModel = require("../Models/Admin");
const { sanitizeDocument, sanitizeDocuments } = require("../utils/sanitize");

exports.register = tryTocatchFn(async (req, res, next) => {
  const { name, email, password, phoneNumber } = req.body;

  if (!name || !email || !password || !phoneNumber) {
    return next(new ErrorResponse("Name, email, password and phoneNumber are required", 400));
  }

  const exists = await AdminModel.exists({ $or: [{ email }, { phoneNumber }] });
  if (exists) {
    return next(new ErrorResponse("Admin already exists with the same email or phone", 400));
  }

  const admin = await AdminModel.create({ name, email, phoneNumber, password });
  res.status(201).json({ success: true, status: 201, message: "Admin created successfully", data: sanitizeDocument(admin) });
});

exports.signin = tryTocatchFn(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorResponse("Email and password are required", 400));
  }

  const admin = await AdminModel.findOne({ email }).select("+password");
  if (!admin) {
    return next(new ErrorResponse("Invalid credentials", 400));
  }

  const verified = await admin.verifyPassword(password);
  if (!verified) {
    return next(new ErrorResponse("Invalid credentials", 400));
  }

  const token = admin.generateToken();
  res.status(200).json({
    success: true,
    message: "Admin signed in successfully",
    token,
    data: sanitizeDocument(admin),
  });
});

exports.findAll = tryTocatchFn(async (req, res) => {
  const admins = await AdminModel.find();
  res.status(200).json({ success: true, message: "Data found", data: sanitizeDocuments(admins) });
});

exports.me = tryTocatchFn(async (req, res) => {
  res.status(200).json({ success: true, message: "Profile info", data: req.admin || req.seller || req.user });
});

exports.update = tryTocatchFn(async (req, res, next) => {
  const { name, email, phoneNumber } = req.body;

  if (!name || !email || !phoneNumber) {
    return next(new ErrorResponse("Name, email and phoneNumber are required", 400));
  }

  const exists = await AdminModel.exists({
    _id: { $ne: req.admin._id },
    $or: [{ email }, { phoneNumber }],
  });

  if (exists) {
    return next(new ErrorResponse("Admin already exists with the same email or phone", 400));
  }

  const admin = await AdminModel.findByIdAndUpdate(
    req.admin._id,
    { name, email, phoneNumber },
    { new: true, runValidators: true }
  );

  res.status(200).json({ success: true, message: "Successfully updated", data: admin });
});

exports.updatePassword = tryTocatchFn(async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return next(new ErrorResponse("Old password and new password are required", 400));
  }

  const admin = await AdminModel.findById(req.admin._id).select("+password");
  if (!admin) {
    return next(new ErrorResponse("Admin not found", 404));
  }

  const verified = await admin.verifyPassword(oldPassword);
  if (!verified) {
    return next(new ErrorResponse("Previous password does not match", 400));
  }

  admin.password = newPassword;
  await admin.save();
  res.status(200).json({ success: true, message: "Password changed successfully" });
});
