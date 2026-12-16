const menuModel = require("../models/menuModel");
const cache = require("../cache");

const MENU_KEY = "menu:all";

async function getMenu(req, res) {
  const { value, hit } = await cache.getOrSet(MENU_KEY, () => menuModel.getAll());
  res.set("X-Cache", hit ? "HIT" : "MISS");
  res.json(value);
}

async function updateMenuItem(req, res) {

  if (!/^\d+$/.test(req.params.id)) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  const item = menuModel.updatePrice(Number(req.params.id), req.body.price);
  if (!item) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  await cache.invalidate(MENU_KEY); 
  res.json(item);
}

module.exports = { getMenu, updateMenuItem, MENU_KEY };