const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");

exports.create = tryTocatchFn(async (req, res, next) => {
  return next(new ErrorResponse("This experimental chat controller is disabled. Use /api/chats/send instead.", 501));
});
