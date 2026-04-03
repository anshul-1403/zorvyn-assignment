const { getDb } = require("../../config/database");

function getSummary() {
  const db = getDb();

  const row = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
      COUNT(*) AS total_records,
      COUNT(CASE WHEN type = 'income'  THEN 1 END) AS income_count,
      COUNT(CASE WHEN type = 'expense' THEN 1 END) AS expense_count
    FROM financial_records
    WHERE is_deleted = 0
  `).get();

  return {
    total_income:    +row.total_income.toFixed(2),
    total_expenses:  +row.total_expenses.toFixed(2),
    net_balance:     +(row.total_income - row.total_expenses).toFixed(2),
    total_records:   row.total_records,
    income_count:    row.income_count,
    expense_count:   row.expense_count,
  };
}

function getCategoryBreakdown(typeFilter) {
  const db = getDb();

  let query = `
    SELECT
      category,
      type,
      COUNT(*)            AS record_count,
      SUM(amount)         AS total,
      AVG(amount)         AS average,
      MIN(amount)         AS min_amount,
      MAX(amount)         AS max_amount
    FROM financial_records
    WHERE is_deleted = 0
  `;
  const params = [];

  if (typeFilter) {
    query += " AND type = ?";
    params.push(typeFilter);
  }

  query += " GROUP BY category, type ORDER BY total DESC";

  const rows = db.prepare(query).all(...params);

  return rows.map((r) => ({
    category:     r.category,
    type:         r.type,
    record_count: r.record_count,
    total:        +r.total.toFixed(2),
    average:      +r.average.toFixed(2),
    min_amount:   +r.min_amount.toFixed(2),
    max_amount:   +r.max_amount.toFixed(2),
  }));
}

function getMonthlyTrends(months = 12) {
  const db = getDb();

  const rows = db.prepare(`
    SELECT
      strftime('%Y-%m', date) AS month,
      COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses,
      COUNT(*) AS record_count
    FROM financial_records
    WHERE is_deleted = 0
      AND date >= date('now', ? || ' months')
    GROUP BY month
    ORDER BY month ASC
  `).all(`-${months}`);

  return rows.map((r) => ({
    month:        r.month,
    income:       +r.income.toFixed(2),
    expenses:     +r.expenses.toFixed(2),
    net:          +(r.income - r.expenses).toFixed(2),
    record_count: r.record_count,
  }));
}

function getWeeklyTrends(weeks = 8) {
  const db = getDb();

  const rows = db.prepare(`
    SELECT
      strftime('%Y-W%W', date) AS week,
      COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses,
      COUNT(*) AS record_count
    FROM financial_records
    WHERE is_deleted = 0
      AND date >= date('now', ? || ' days')
    GROUP BY week
    ORDER BY week ASC
  `).all(`-${weeks * 7}`);

  return rows.map((r) => ({
    week:         r.week,
    income:       +r.income.toFixed(2),
    expenses:     +r.expenses.toFixed(2),
    net:          +(r.income - r.expenses).toFixed(2),
    record_count: r.record_count,
  }));
}

function getRecentActivity(limit = 10) {
  const db = getDb();

  const records = db.prepare(`
    SELECT
      r.id, r.amount, r.type, r.category, r.date, r.notes,
      r.created_at, u.name AS created_by_name
    FROM financial_records r
    LEFT JOIN users u ON r.user_id = u.id
    WHERE r.is_deleted = 0
    ORDER BY r.date DESC, r.created_at DESC
    LIMIT ?
  `).all(limit);

  return records;
}

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getWeeklyTrends, getRecentActivity };
