const db = require("../db/connection");
const menuModel = require("./menuModel");
const branchModel = require("./branchModel");

const insertOrder = db.prepare(
  "INSERT INTO orders (branch_id, customer_name, phone, total_amount) VALUES (?, ?, ?, ?)"
);
const insertItem = db.prepare(
  "INSERT INTO order_items (order_id, item_id, item_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)"
);
const selectOrder = db.prepare(
  `SELECT o.order_id, o.customer_name, o.phone, b.branch_code, o.order_status,
          o.total_amount, o.created_at, o.updated_at
   FROM orders AS o
   INNER JOIN branches AS b ON b.branch_id = o.branch_id
   WHERE o.order_id = ?`
);
const selectItems = db.prepare(
  "SELECT item_id, item_name, unit_price, quantity FROM order_items WHERE order_id = ? ORDER BY order_item_id"
);
const updateStatusStmt = db.prepare(
  "UPDATE orders SET order_status = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?"
);

function parseOrderId(publicId) {
  const match = /^NQ(\d+)$/.exec(String(publicId));
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isSafeInteger(n) ? n : null;
}

function format(row) {
  const items = selectItems.all(row.order_id).map((i) => ({
    productId: i.item_id,
    name: i.item_name,
    price: i.unit_price,
    quantity: i.quantity,
  }));

  return {
    id: "NQ" + row.order_id,
    customerName: row.customer_name,
    phone: row.phone,
    branchId: row.branch_code,
    items,
    total: row.total_amount,
    status: row.order_status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const createOrder = db.transaction(({ customerName, phone, branchId, items }) => {
  const branch = branchModel.findActiveByCode(branchId.trim());

  const lines = items.map((entry) => {
    const product = menuModel.findById(entry.productId);
    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: entry.quantity,
    };
  });

  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

  const result = insertOrder.run(branch.branch_id, customerName.trim(), phone, total);
  const orderId = Number(result.lastInsertRowid);

  for (const line of lines) {
    insertItem.run(orderId, line.productId, line.name, line.price, line.quantity);
  }
  return orderId;
});

function create(data) {
  const orderId = createOrder(data);
  return format(selectOrder.get(orderId));
}

function findById(publicId) {
  const id = parseOrderId(publicId);
  if (id === null) return null;

  const row = selectOrder.get(id);
  return row ? format(row) : null;
}

function updateStatus(publicId, status) {
  const id = parseOrderId(publicId);
  if (id === null) return null;

  const result = updateStatusStmt.run(status, id);
  if (result.changes === 0) return null;

  return findById(publicId);
}


module.exports = { create, findById, updateStatus };