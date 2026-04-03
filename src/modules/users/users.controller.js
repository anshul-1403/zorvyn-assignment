const usersService = require("./users.service");
const { sendSuccess } = require("../../utils/ApiResponse");

function getAllUsers(req, res, next) {
  try {
    const { users, meta } = usersService.getAllUsers(req.query);
    return sendSuccess(res, { data: users, meta, message: "Users retrieved successfully." });
  } catch (err) { next(err); }
}

function getUserById(req, res, next) {
  try {
    const user = usersService.getUserById(req.params.id);
    return sendSuccess(res, { data: user, message: "User retrieved successfully." });
  } catch (err) { next(err); }
}

function updateUserRole(req, res, next) {
  try {
    const user = usersService.updateUserRole(req.params.id, req.body.role, req.user.id);
    return sendSuccess(res, { data: user, message: `Role updated to '${req.body.role}' successfully.` });
  } catch (err) { next(err); }
}

function updateUserStatus(req, res, next) {
  try {
    const user = usersService.updateUserStatus(req.params.id, req.body.status, req.user.id);
    return sendSuccess(res, { data: user, message: `User status updated to '${req.body.status}'.` });
  } catch (err) { next(err); }
}

function deleteUser(req, res, next) {
  try {
    usersService.deleteUser(req.params.id, req.user.id);
    return sendSuccess(res, { message: "User deleted successfully." });
  } catch (err) { next(err); }
}

module.exports = { getAllUsers, getUserById, updateUserRole, updateUserStatus, deleteUser };
