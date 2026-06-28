const jwt = require("jsonwebtoken");

const getTokenFromRequest = (req) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  return authHeader.split(" ")[1];
};

const getSecretForRole = (role) => {
  if (role === "admin") return process.env.ADMIN_PASSWORD_SECRET;
  if (role === "seller") return process.env.SELLER_PASSWORD_SECRET || process.env.ADMIN_PASSWORD_SECRET;
  if (role === "user") return process.env.USER_PASSWORD_SECRET;
  return process.env.ADMIN_PASSWORD_SECRET;
};

const signToken = (payload, secret, expiresIn = "3d") => jwt.sign(payload, secret, { expiresIn });

module.exports = {
  getTokenFromRequest,
  getSecretForRole,
  signToken,
};
