const toPaise = (rupees) => Math.round(rupees * 100);
const toRupees = (paise) => paise / 100;

function assertMoney(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative number`);
  }
}

function assertRate(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
    throw new RangeError(`${name} must be a number from 0 to 100`);
  }
}

function calculateSubtotal(items) {
  if (!Array.isArray(items)) {
    throw new TypeError("items must be an array");
  }

  let paise = 0;
  for (const item of items) {
    if (!item || typeof item !== "object") {
      throw new TypeError("each item must be an object");
    }
    assertMoney(item.price, "price");
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new RangeError("quantity must be a whole number of at least 1");
    }
    paise += toPaise(item.price) * item.quantity;
  }
  return toRupees(paise);
}


function calculateDiscount(subtotal, discount) {
  assertMoney(subtotal, "subtotal");
  if (discount === null || discount === undefined) return 0;

  const { type, value } = discount;

  if (type === "percent") {
    assertRate(value, "discount percent");
    return toRupees(Math.round((toPaise(subtotal) * value) / 100));
  }
  if (type === "flat") {
    assertMoney(value, "discount amount");
    return toRupees(Math.min(toPaise(value), toPaise(subtotal))); // never below zero
  }
  throw new TypeError('discount type must be "percent" or "flat"');
}

function calculateTax(amount, ratePercent) {
  assertMoney(amount, "amount");
  assertRate(ratePercent, "tax rate");
  return toRupees(Math.round((toPaise(amount) * ratePercent) / 100));
}

function calculateBill({ items, taxRate = 5, discount = null }) {
  const subtotal = calculateSubtotal(items);
  const discountAmount = calculateDiscount(subtotal, discount);
  const taxable = toRupees(toPaise(subtotal) - toPaise(discountAmount));
  const tax = calculateTax(taxable, taxRate);
  const total = toRupees(toPaise(taxable) + toPaise(tax));

  return { subtotal, discount: discountAmount, taxable, tax, total };
}

function splitBill(total, people) {
  assertMoney(total, "total");
  if (!Number.isInteger(people) || people < 1) {
    throw new RangeError("people must be a whole number of at least 1");
  }

  const totalPaise = toPaise(total);
  const base = Math.floor(totalPaise / people);
  const remainder = totalPaise % people;

  return Array.from({ length: people }, (_, i) =>
    toRupees(base + (i < remainder ? 1 : 0))
  );
}

module.exports = { calculateSubtotal, calculateDiscount, calculateTax, calculateBill, splitBill };