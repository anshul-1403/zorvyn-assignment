const authService = require("./auth.service");
const { sendSuccess } = require("../../utils/ApiResponse");

function register(req, res, next) {
  try {
    const result = authService.register(req.body);
    return sendSuccess(res, {
      data: result,
      message: "Account created successfully. Welcome!",
      status: 201,
    });
  } catch (err) {
    next(err);
  }
}

function login(req, res, next) {
  try {
    const result = authService.login(req.body);
    return sendSuccess(res, {
      data: result,
      message: "Logged in successfully.",
    });
  } catch (err) {
    next(err);
  }
}

function getMe(req, res) {
  return sendSuccess(res, {
    data: req.user,
    message: "Profile retrieved successfully.",
  });
}

module.exports = { register, login, getMe };
