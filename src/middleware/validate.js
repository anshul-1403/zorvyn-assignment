const ApiError = require("../utils/ApiError");

function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {

      const details = result.error.errors.reduce((acc, err) => {
        const key = err.path.join(".");
        acc[key || "value"] = err.message;
        return acc;
      }, {});

      return next(ApiError.badRequest("Validation failed. Please check your input.", details));
    }

    req[source] = result.data;
    next();
  };
}

module.exports = { validate };
