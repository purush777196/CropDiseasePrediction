/**
 * Global error-handling middleware.
 * Place after all routes: app.use(errorHandler);
 */
module.exports = function errorHandler(err, req, res, _next) {
  console.error(err.stack);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || "Internal Server Error",
  });
};
