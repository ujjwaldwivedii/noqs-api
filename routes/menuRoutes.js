const express = require("express");
const { getMenu, updateMenuItem } = require("../controllers/menuController");
const { validateMenuUpdate } = require("../middleware/validateMenu");

const router = express.Router();

router.get("/", getMenu);
router.put("/:id", validateMenuUpdate, updateMenuItem);

module.exports = router;