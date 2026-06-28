const tryTocatchFn = require("./tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");
const SellerModel = require("../Models/Seller");
const jwt = require("jsonwebtoken");
const { getTokenFromRequest } = require("../utils/auth");

exports.isSeller = tryTocatchFn(async (req, res, next) => {
  const token = getTokenFromRequest(req);

  if (!token) {
    return next(new ErrorResponse("Not authorized to access this route", 401));
  }

  const decoded = jwt.verify(token, process.env.SELLER_PASSWORD_SECRET || process.env.ADMIN_PASSWORD_SECRET);
  if (decoded.role !== "seller") {
    return next(new ErrorResponse("Seller access required", 403));
  }

  const seller = await SellerModel.findById(decoded.id);
  if (!seller) {
    return next(new ErrorResponse("Not authorized to access this route", 401));
  }

  req.seller = seller;
  next();
});
