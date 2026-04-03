require("dotenv").config();

const app = require("./src/app");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "localhost";

require("./src/config/database").getDb();

const server = app.listen(PORT, HOST, () => {
  console.log("");
  console.log("╔═══════════════════════════════════════════════╗");
  console.log("║       Finance Dashboard API — Running         ║");
  console.log("╠═══════════════════════════════════════════════╣");
  console.log(`║  Server:   http://${HOST}:${PORT}              `);
  console.log(`║  API:      http://${HOST}:${PORT}/api          `);
  console.log(`║  Docs:     http://${HOST}:${PORT}/api/docs     `);
  console.log(`║  Health:   http://${HOST}:${PORT}/api/health   `);
  console.log("╚═══════════════════════════════════════════════╝");
  console.log("");
});

process.on("SIGTERM", () => {
  console.log("SIGTERM received — shutting down gracefully...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("\nSIGINT received — shutting down gracefully...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

module.exports = server;
