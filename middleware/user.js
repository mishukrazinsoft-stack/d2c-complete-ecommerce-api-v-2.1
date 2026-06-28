const tryTocatchFn = require("./tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const UserModel = require("../Models/User");
const jwt = require("jsonwebtoken");
const { getTokenFromRequest } = require("../utils/auth");

exports.isUser = tryTocatchFn(async (req, res, next) => {
  const token = getTokenFromRequest(req);

  if (!token) {
    return next(new ErrorResponse("Not authorized to access this route", 401));
  }

  const decoded = jwt.verify(token, process.env.USER_PASSWORD_SECRET);
  if (decoded.role !== "user") {
    return next(new ErrorResponse("User access required", 403));
  }

  const user = await UserModel.findById(decoded.id);
  if (!user) {
    return next(new ErrorResponse("Not authorized to access this route", 401));
  }

  req.user = user;
  next();
});
