const ApiError = require("../utils/ApiError");
const { sendError } = require("../utils/ApiResponse");

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {

  if (process.env.NODE_ENV !== "test") {
    console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);
    if (!(err instanceof ApiError)) {
      console.error(err.stack);
    }
  }

  if (err instanceof ApiError) {
    return sendError(res, {
      message: err.message,
      status: err.statusCode,
      details: err.details,
    });
  }

  return sendError(res, {
    message: "An unexpected error occurred. Please try again later.",
    status: 500,
  });
}

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.path}`));
}

module.exports = { errorHandler, notFoundHandler };
