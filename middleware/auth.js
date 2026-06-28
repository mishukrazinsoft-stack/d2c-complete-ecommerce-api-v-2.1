const tryTocatchFn = require("./tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const AdminModel = require("../Models/Admin");
const jwt = require("jsonwebtoken");
const { getTokenFromRequest } = require("../utils/auth");

exports.isAdmin = tryTocatchFn(async (req, res, next) => {
  const token = getTokenFromRequest(req);

  if (!token) {
    return next(new ErrorResponse("Not authorized to access this route", 401));
  }

  const decoded = jwt.verify(token, process.env.ADMIN_PASSWORD_SECRET);
  if (decoded.role !== "admin") {
    return next(new ErrorResponse("Admin access required", 403));
  }

  const admin = await AdminModel.findById(decoded.id);
  if (!admin) {
    return next(new ErrorResponse("Not authorized to access this route", 401));
  }

  req.admin = admin;
  next();
});
