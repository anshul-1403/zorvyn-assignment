const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");
const { getDb } = require("../config/database");

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw ApiError.unauthorized("No authentication token provided. Please log in.");
    }

    const token = authHeader.split(" ")[1];

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        throw ApiError.unauthorized("Your session has expired. Please log in again.");
      }
      throw ApiError.unauthorized("Invalid authentication token.");
    }

    const db = getDb();
    const user = db.prepare(
      "SELECT id, name, email, role, status FROM users WHERE id = ?"
    ).get(payload.id);

    if (!user) {
      throw ApiError.unauthorized("User account not found.");
    }

    if (user.status === "inactive") {
      throw ApiError.forbidden("Your account has been deactivated. Contact an administrator.");
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { authenticate };
