const menuModel = require("./menuModel");

const orders = [];
let nextOrderNumber = 1001;

function create({ customerName, phone, branchId, items }) {
  const detailedItems = items.map((entry) => {
    const product = menuModel.findById(entry.productId);
    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: entry.quantity,
    };
  });

  const total = detailedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const order = {
    id: "NQ" + nextOrderNumber++,
    customerName: customerName.trim(),
    phone,
    branchId: branchId.trim(),
    items: detailedItems,
    total,
    status: "placed",
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  return order;
}

function findById(id) {
  return orders.find((order) => order.id === id);
}

function updateStatus(id, status) {
  const order = findById(id);
  if (!order) return null;

  order.status = status;
  order.updatedAt = new Date().toISOString();
  return order;
}

module.exports = { create, findById, updateStatus };