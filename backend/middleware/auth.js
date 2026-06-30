const jwt = require("jsonwebtoken");

/**
 * Middleware to protect routes – verifies JWT from Authorization header.
 */
function auth(req, res, next) {
  const header = req.header("Authorization");
  if (!header) return res.status(401).json({ error: "No token, authorization denied" });

  const token = header.startsWith("Bearer ") ? header.slice(7) : header;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Token is not valid" });
  }
}

/**
 * Middleware for optional authentication.
 * Does not block request if no token is provided.
 */
function optionalAuth(req, res, next) {
  const header = req.header("Authorization");
  if (header) {
    const token = header.startsWith("Bearer ") ? header.slice(7) : header;
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      // Ignore invalid token for optional auth
    }
  }
  next();
}

module.exports = auth;
module.exports.optionalAuth = optionalAuth;
