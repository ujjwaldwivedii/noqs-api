const db = require("../db/connection");
const { timed } = require("../utils/timing");

const selectAll = db.prepare(
  "SELECT item_id AS id, category, name, description, image, price FROM menu_items ORDER BY item_id"
);
const selectById = db.prepare(
  "SELECT item_id AS id, category, name, description, image, price FROM menu_items WHERE item_id = ?"
);
const updatePriceStmt = db.prepare(
  "UPDATE menu_items SET price = ? WHERE item_id = ?"
);

function getAll() {
  return selectAll.all();
}

function findById(id) {
  return selectById.get(id);
}


function updatePrice(id, price) {
  const result = updatePriceStmt.run(price, id);
  if (result.changes === 0) return undefined;
  return selectById.get(id);
}

module.exports = {
  getAll: timed("db menu_items.getAll", getAll),
  findById,
  updatePrice: timed("db menu_items.updatePrice", updatePrice),
};