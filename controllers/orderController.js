const orderModel = require("../models/orderModel");

function createOrder(req, res) {
  const order = orderModel.create(req.body);
  res.status(201).json(order);
}

function updateOrder(req, res) {
  const order = orderModel.updateStatus(req.params.id, req.body.status);

  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }
  res.json(order);
}

module.exports = { createOrder, updateOrder };