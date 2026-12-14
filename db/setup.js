const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const db = new Database(path.join(__dirname, "noqs.db"));

db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));
db.exec(fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8"));

const counts = {
  merchants: db.prepare("SELECT COUNT(*) AS n FROM merchants"),
  branches: db.prepare("SELECT COUNT(*) AS n FROM branches"),
  menu_items: db.prepare("SELECT COUNT(*) AS n FROM menu_items"),
  orders: db.prepare("SELECT COUNT(*) AS n FROM orders"),
};
console.log("Database ready:");
for (const [table, stmt] of Object.entries(counts)) {
    console.log("  " + table.padEnd(10) + ":", stmt.get().n);
}
db.close();