const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { getDb } = require("../../config/database");
const ApiError = require("../../utils/ApiError");

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = process.env.JWT_EXPIRY || "24h";

function register(data) {
  const db = getDb();

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(data.email);
  if (existing) {
    throw ApiError.conflict("An account with this email address already exists.");
  }

  const hashedPassword = bcrypt.hashSync(data.password, SALT_ROUNDS);
  const id = uuidv4();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (id, name, email, password, role, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'active', ?, ?)
  `).run(id, data.name, data.email, hashedPassword, data.role, now, now);

  const user = db.prepare(
    "SELECT id, name, email, role, status, created_at FROM users WHERE id = ?"
  ).get(id);

  const token = generateToken(user);
  return { user, token };
}

function login(credentials) {
  const db = getDb();

  const user = db.prepare(
    "SELECT id, name, email, password, role, status, created_at FROM users WHERE email = ?"
  ).get(credentials.email);

  if (!user || !bcrypt.compareSync(credentials.password, user.password)) {
    throw ApiError.unauthorized("Invalid email or password.");
  }

  if (user.status === "inactive") {
    throw ApiError.forbidden("Your account has been deactivated. Contact an administrator.");
  }

  const { password: _pwd, ...safeUser } = user;
  const token = generateToken(safeUser);
  return { user: safeUser, token };
}

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
}

module.exports = { register, login };
