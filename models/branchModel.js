const db = require("../db/connection");

const selectActiveByCode = db.prepare(
  "SELECT branch_id, branch_code, name, city FROM branches WHERE branch_code = ? AND is_active = 1"
);

function findActiveByCode(code) {
  return selectActiveByCode.get(code);
}

module.exports = { findActiveByCode };