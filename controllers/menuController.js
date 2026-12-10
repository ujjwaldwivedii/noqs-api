const menuModel = require("../models/menuModel");

function getMenu(req, res) {
  res.json(menuModel.getAll());
}

module.exports = { getMenu };