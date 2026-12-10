const express = require("express");
const { createOrder, updateOrder } = require("../controllers/orderController");
const { validateOrder, validateOrderUpdate } = require("../middleware/validateOrder");

const router = express.Router();

router.post("/", validateOrder, createOrder);
router.put("/:id", validateOrderUpdate, updateOrder);

module.exports = router;