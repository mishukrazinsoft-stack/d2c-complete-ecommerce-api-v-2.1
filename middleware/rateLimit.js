// Optional rate limiter. Install express-rate-limit before enabling this middleware.
let limiter = (req, res, next) => next();

try {
  const rateLimit = require("express-rate-limit");
  limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    skipSuccessfulRequests: true,
  });
} catch (error) {
  // express-rate-limit is optional in this project.
}

module.exports = limiter;
