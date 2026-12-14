const path = require("path");
const Database = require("better-sqlite3");

const db = new Database(process.env.DB_PATH || path.join(__dirname, "noqs.db"));
db.pragma("foreign_keys = ON");

module.exports = db;