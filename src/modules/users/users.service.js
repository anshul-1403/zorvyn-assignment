const { getDb } = require("../../config/database");
const ApiError = require("../../utils/ApiError");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

function getAllUsers(query) {
  const db = getDb();
  const { page, limit, offset } = parsePagination(query);

  const total = db.prepare("SELECT COUNT(*) as count FROM users").get().count;
  const users = db.prepare(`
    SELECT id, name, email, role, status, created_at, updated_at
    FROM users
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);

  return { users, meta: buildPaginationMeta(total, page, limit) };
}

function getUserById(id) {
  const db = getDb();
  const user = db.prepare(
    "SELECT id, name, email, role, status, created_at, updated_at FROM users WHERE id = ?"
  ).get(id);

  if (!user) throw ApiError.notFound(`No user found with ID: ${id}`);
  return user;
}

function updateUserRole(id, role, requestingUserId) {
  const db = getDb();

  if (id === requestingUserId) {
    throw ApiError.badRequest("You cannot change your own role.");
  }

  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
  if (!user) throw ApiError.notFound(`No user found with ID: ${id}`);

  db.prepare(
    "UPDATE users SET role = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(role, id);

  return db.prepare(
    "SELECT id, name, email, role, status, created_at, updated_at FROM users WHERE id = ?"
  ).get(id);
}

function updateUserStatus(id, status, requestingUserId) {
  const db = getDb();

  if (id === requestingUserId && status === "inactive") {
    throw ApiError.badRequest("You cannot deactivate your own account.");
  }

  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
  if (!user) throw ApiError.notFound(`No user found with ID: ${id}`);

  db.prepare(
    "UPDATE users SET status = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(status, id);

  return db.prepare(
    "SELECT id, name, email, role, status, created_at, updated_at FROM users WHERE id = ?"
  ).get(id);
}

function deleteUser(id, requestingUserId) {
  const db = getDb();

  if (id === requestingUserId) {
    throw ApiError.badRequest("You cannot delete your own account.");
  }

  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
  if (!user) throw ApiError.notFound(`No user found with ID: ${id}`);

  db.prepare("DELETE FROM users WHERE id = ?").run(id);
}

module.exports = { getAllUsers, getUserById, updateUserRole, updateUserStatus, deleteUser };
