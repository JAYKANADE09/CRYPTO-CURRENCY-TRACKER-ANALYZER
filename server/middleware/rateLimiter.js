// Rate limiting DISABLED for local development.
// Replace this file with a real rate limiter before deploying to production.

const passThrough = (req, res, next) => next();

module.exports = {
  apiLimiter:    passThrough,
  authLimiter:   passThrough,
  cryptoLimiter: passThrough,
};
