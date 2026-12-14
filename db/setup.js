const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const db = new Database(path.join(__dirname, "noqs.db"));

db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));
db.exec(fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8"));

const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

console.log("Database ready:");
console.log("  merchants :", count("merchants"));
console.log("  branches  :", count("branches"));
console.log("  menu_items:", count("menu_items"));
console.log("  orders    :", count("orders"));

db.close();