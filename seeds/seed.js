require("dotenv").config();

const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { getDb } = require("../src/config/database");

const SALT_ROUNDS = 10;

const USERS = [
  {
    name: "Admin User",
    email: "admin@finance.dev",
    password: "Admin@123",
    role: "admin",
  },
  {
    name: "Alice Analyst",
    email: "analyst@finance.dev",
    password: "Analyst@123",
    role: "analyst",
  },
  {
    name: "Victor Viewer",
    email: "viewer@finance.dev",
    password: "Viewer@123",
    role: "viewer",
  },
];

const CATEGORIES = {
  income:  ["salary", "freelance", "investment", "business", "other_income"],
  expense: ["food", "transport", "utilities", "rent", "healthcare", "entertainment", "shopping", "education"],
};

function randomBetween(min, max) {
  return +(Math.random() * (max - min) + min).toFixed(2);
}

function randomDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysAgo));
  return d.toISOString().split("T")[0];
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const SAMPLE_NOTES = {
  salary:        ["Monthly salary deposit", "Q1 salary payment", "Salary for March"],
  freelance:     ["Website project payment", "Design consulting fee", "Freelance development"],
  investment:    ["Dividend payout", "Stock returns", "Mutual fund distribution"],
  business:      ["Client invoice #1042", "B2B service revenue", "Business sale proceeds"],
  other_income:  ["Tax refund", "Cashback reward", "Referral bonus"],
  food:          ["Groceries at SuperMart", "Restaurant dinner", "Weekly grocery run"],
  transport:     ["Monthly metro pass", "Uber rides", "Fuel refill"],
  utilities:     ["Electricity bill", "Internet subscription", "Water bill"],
  rent:          ["Monthly apartment rent", "Office space lease"],
  healthcare:    ["Doctor consultation", "Pharmacy purchase", "Health insurance premium"],
  entertainment: ["Netflix subscription", "Movie tickets", "Spotify premium"],
  shopping:      ["New laptop bag", "Online clothing order", "Electronics purchase"],
  education:     ["Online course purchase", "Textbook purchase", "Workshop fee"],
};

async function seed() {
  const db = getDb();

  console.log("🌱 Starting database seed...\n");

  db.prepare("DELETE FROM financial_records").run();
  db.prepare("DELETE FROM users").run();
  console.log("✅ Cleared existing data");

  const userIds = {};
  for (const user of USERS) {
    const id = uuidv4();
    const hashedPwd = bcrypt.hashSync(user.password, SALT_ROUNDS);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, name, email, password, role, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'active', ?, ?)
    `).run(id, user.name, user.email, hashedPwd, user.role, now, now);

    userIds[user.role] = id;
    console.log(`✅ Created ${user.role}: ${user.email}`);
  }

  const allUserIds = Object.values(userIds);
  const insertRecord = db.prepare(`
    INSERT INTO financial_records (id, user_id, amount, type, category, date, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const records = [];

  for (let i = 0; i < 12; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    d.setDate(1);
    records.push({
      type: "income", category: "salary",
      amount: randomBetween(4500, 5500),
      date: d.toISOString().split("T")[0],
      notes: `Monthly salary — ${d.toLocaleString("default", { month: "long", year: "numeric" })}`,
    });
  }

  for (let i = 0; i < 28; i++) {
    const type = Math.random() > 0.45 ? "expense" : "income";
    const cats = CATEGORIES[type];
    const category = randomItem(cats);
    const notes = randomItem(SAMPLE_NOTES[category] || [""]);
    records.push({
      type,
      category,
      amount: type === "income" ? randomBetween(200, 3000) : randomBetween(20, 800),
      date: randomDate(365),
      notes,
    });
  }

  records.sort(() => Math.random() - 0.5);

  for (const record of records) {
    const now = new Date().toISOString();
    const userId = randomItem(allUserIds);
    insertRecord.run(uuidv4(), userId, record.amount, record.type, record.category, record.date, record.notes, now, now);
  }

  console.log(`✅ Inserted ${records.length} financial records`);

  console.log("\n🎉 Seed complete!\n");
  console.log("Demo credentials:");
  console.log("─────────────────────────────────────────");
  console.log("  admin@finance.dev    / Admin@123    (admin)");
  console.log("  analyst@finance.dev  / Analyst@123  (analyst)");
  console.log("  viewer@finance.dev   / Viewer@123   (viewer)");
  console.log("─────────────────────────────────────────\n");

  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
