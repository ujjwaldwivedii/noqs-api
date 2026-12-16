const menuModel = require("../models/menuModel");
const cache = require("../cache");

const MENU_KEY = "menu:all";

async function getMenu(req, res) {
  const { value, hit } = await cache.getOrSet(MENU_KEY, () => menuModel.getAll());
  res.set("X-Cache", hit ? "HIT" : "MISS"); 
  res.json(value);
}

module.exports = { getMenu, MENU_KEY };