const ApiError = require("../utils/ApiError");

const ROLE_HIERARCHY = ["viewer", "analyst", "admin"];

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      return next(
        ApiError.forbidden(
          `This action requires one of the following roles: ${allowedRoles.join(", ")}. ` +
          `Your current role is: ${userRole}.`
        )
      );
    }

    next();
  };
}

function hasMinRole(userRole, requiredRole) {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(requiredRole);
}

module.exports = { authorize, hasMinRole };
