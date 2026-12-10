const menu = require("../data/menu.json");

function getAll() {
  return menu;
}

function findById(id) {
  return menu.find((item) => item.id === id);
}

module.exports = { getAll, findById };