const { v4: uuidv4 } = require("uuid");
const { getDb } = require("../../config/database");
const ApiError = require("../../utils/ApiError");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

function buildFilters(filters) {
  const conditions = ["r.is_deleted = 0"];
  const params = [];

  if (filters.type) {
    conditions.push("r.type = ?");
    params.push(filters.type);
  }
  if (filters.category) {
    conditions.push("r.category LIKE ?");
    params.push(`%${filters.category}%`);
  }
  if (filters.startDate) {
    conditions.push("r.date >= ?");
    params.push(filters.startDate);
  }
  if (filters.endDate) {
    conditions.push("r.date <= ?");
    params.push(filters.endDate);
  }
  if (filters.search) {
    conditions.push("(r.notes LIKE ? OR r.category LIKE ?)");
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  return { where: conditions.join(" AND "), params };
}

function getAllRecords(query) {
  const db = getDb();
  const { page, limit, offset } = parsePagination(query);
  const { where, params } = buildFilters(query);

  const total = db.prepare(`
    SELECT COUNT(*) as count FROM financial_records r WHERE ${where}
  `).get(...params).count;

  const records = db.prepare(`
    SELECT
      r.id, r.user_id, r.amount, r.type, r.category, r.date, r.notes,
      r.created_at, r.updated_at,
      u.name as created_by_name
    FROM financial_records r
    LEFT JOIN users u ON r.user_id = u.id
    WHERE ${where}
    ORDER BY r.date DESC, r.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  return { records, meta: buildPaginationMeta(total, page, limit) };
}

function getRecordById(id) {
  const db = getDb();
  const record = db.prepare(`
    SELECT
      r.id, r.user_id, r.amount, r.type, r.category, r.date, r.notes,
      r.created_at, r.updated_at,
      u.name as created_by_name
    FROM financial_records r
    LEFT JOIN users u ON r.user_id = u.id
    WHERE r.id = ? AND r.is_deleted = 0
  `).get(id);

  if (!record) throw ApiError.notFound(`No financial record found with ID: ${id}`);
  return record;
}

function createRecord(data, userId) {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO financial_records (id, user_id, amount, type, category, date, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, userId, data.amount, data.type, data.category, data.date, data.notes || "", now, now);

  return getRecordById(id);
}

function updateRecord(id, data) {
  const db = getDb();

  const existing = db.prepare(
    "SELECT id FROM financial_records WHERE id = ? AND is_deleted = 0"
  ).get(id);
  if (!existing) throw ApiError.notFound(`No financial record found with ID: ${id}`);

  const fields = [];
  const params = [];

  if (data.amount !== undefined) { fields.push("amount = ?"); params.push(data.amount); }
  if (data.type !== undefined)   { fields.push("type = ?");   params.push(data.type); }
  if (data.category !== undefined) { fields.push("category = ?"); params.push(data.category); }
  if (data.date !== undefined)   { fields.push("date = ?");   params.push(data.date); }
  if (data.notes !== undefined)  { fields.push("notes = ?");  params.push(data.notes); }

  if (fields.length === 0) {
    throw ApiError.badRequest("No valid fields provided to update.");
  }

  fields.push("updated_at = datetime('now')");
  params.push(id);

  db.prepare(`UPDATE financial_records SET ${fields.join(", ")} WHERE id = ?`).run(...params);
  return getRecordById(id);
}

function deleteRecord(id) {
  const db = getDb();

  const existing = db.prepare(
    "SELECT id FROM financial_records WHERE id = ? AND is_deleted = 0"
  ).get(id);
  if (!existing) throw ApiError.notFound(`No financial record found with ID: ${id}`);

  db.prepare(
    "UPDATE financial_records SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?"
  ).run(id);
}

module.exports = { getAllRecords, getRecordById, createRecord, updateRecord, deleteRecord };
