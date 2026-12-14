const menuModel = require("../models/menuModel");
const branchModel = require("../models/branchModel");

const VALID_STATUSES = ["placed", "preparing", "ready", "completed", "cancelled"];

function badRequest(res, details) {
  return res.status(400).json({ error: "Bad Request", details });
}


function validateOrder(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return badRequest(res, ["Request body must be a JSON object"]);
  }

  const { customerName, phone, branchId, items } = body;
  const errors = [];

  if (typeof customerName !== "string" || customerName.trim().length < 2) {
    errors.push("customerName is required (at least 2 characters)");
  }
  if (typeof phone !== "string" || !/^[0-9]{10}$/.test(phone)) {
    errors.push("phone is required and must be exactly 10 digits");
  }
  if (typeof branchId !== "string" || branchId.trim() === "") {
    errors.push("branchId is required");
} else if (!branchModel.findActiveByCode(branchId.trim())) {
    errors.push("branchId does not match an open branch");
}

  if (!Array.isArray(items) || items.length === 0) {
    errors.push("items must be a non-empty array");
  } else {
    items.forEach((item, i) => {
      if (!item || typeof item !== "object") {
        errors.push(`items[${i}] must be an object`);
        return;
      }
      if (!Number.isInteger(item.productId) || !menuModel.findById(item.productId)) {
        errors.push(`items[${i}].productId must be an id from the menu`);
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
        errors.push(`items[${i}].quantity must be a whole number from 1 to 20`);
      }
    });
  }

  if (errors.length > 0) return badRequest(res, errors);
  next();
}


function validateOrderUpdate(req, res, next) {
  const status = req.body && req.body.status;

  if (!VALID_STATUSES.includes(status)) {
    return badRequest(res, [`status must be one of: ${VALID_STATUSES.join(", ")}`]);
  }
  next();
}

module.exports = { validateOrder, validateOrderUpdate };