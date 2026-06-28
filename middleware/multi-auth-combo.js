const ErrorResponse = require("../helper/errorResponse");
const AdminModel = require("../Models/Admin");
const SellerModel = require("../Models/Seller");
const UserModel = require("../Models/User");
const jwt = require("jsonwebtoken");
const { getTokenFromRequest, getSecretForRole } = require("../utils/auth");

const modelByRole = {
  admin: AdminModel,
  seller: SellerModel,
  user: UserModel,
};

const attachActor = async (req, decoded) => {
  const Model = modelByRole[decoded.role];
  if (!Model) return null;
  const actor = await Model.findById(decoded.id);
  if (!actor) return null;

  if (decoded.role === "admin") req.admin = actor;
  if (decoded.role === "seller") req.seller = actor;
  if (decoded.role === "user") req.user = actor;
  req.auth = { id: decoded.id, role: decoded.role };
  return actor;
};

exports.auth = (roles = []) => {
  if (typeof roles === "string") roles = [roles];

  return async (req, res, next) => {
    try {
      const token = getTokenFromRequest(req);
      if (!token) {
        return next(new ErrorResponse("Not authorized to access this route", 401));
      }

      const preliminary = jwt.decode(token);
      if (!preliminary || !preliminary.role) {
        return next(new ErrorResponse("Invalid token", 401));
      }

      const decoded = jwt.verify(token, getSecretForRole(preliminary.role));
      if (roles.length && !roles.includes(decoded.role)) {
        return next(new ErrorResponse(`Only ${roles.join(", ")} can do this request.`, 403));
      }

      const actor = await attachActor(req, decoded);
      if (!actor) {
        return next(new ErrorResponse("Not authorized to access this route", 401));
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

exports.authorize = exports.auth;
