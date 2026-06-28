const ErrorResponse = require("../helper/errorResponse");

const errorHandler = (err, req, res, next) => {
  let error = { ...err, message: err.message };

  if (err.name === "CastError") {
    error = new ErrorResponse("No data found. Please recheck your input.", 404);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    error = new ErrorResponse(`${field || "Data"} already exists`, 400);
  }

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((val) => val.message);
    error = new ErrorResponse(message, 422);
  }

  if (err.name === "JsonWebTokenError") {
    error = new ErrorResponse("Invalid token", 401);
  }

  if (err.name === "TokenExpiredError") {
    error = new ErrorResponse("Token expired", 401);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    status: error.statusCode || 500,
    message: error.message || "Server error",
  });
};

module.exports = errorHandler;
