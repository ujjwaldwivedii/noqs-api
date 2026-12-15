const {
  calculateSubtotal,
  calculateDiscount,
  calculateTax,
  calculateBill,
  splitBill,
} = require("../services/billing");

const paise = (rupees) => Math.round(rupees * 100);

describe("calculateSubtotal", () => {
  test("adds price x quantity for every line", () => {
    expect(calculateSubtotal([{ price: 30, quantity: 2 }, { price: 20, quantity: 1 }])).toBe(80);
  });

  test("returns 0 for an empty cart", () => {
    expect(calculateSubtotal([])).toBe(0);
  });

  test("avoids floating-point errors (0.1 x 3)", () => {
    expect(calculateSubtotal([{ price: 0.1, quantity: 3 }])).toBe(0.3);
  });

  test("handles decimal prices (19.99 x 3)", () => {
    expect(calculateSubtotal([{ price: 19.99, quantity: 3 }])).toBe(59.97);
  });

  test("rejects a non-array", () => {
    expect(() => calculateSubtotal("nope")).toThrow(TypeError);
  });

  test("rejects a null item", () => {
    expect(() => calculateSubtotal([null])).toThrow(TypeError);
  });

  test.each([
    ["negative price", { price: -1, quantity: 1 }],
    ["string price", { price: "30", quantity: 1 }],
    ["NaN price", { price: NaN, quantity: 1 }],
    ["zero quantity", { price: 30, quantity: 0 }],
    ["fractional quantity", { price: 30, quantity: 1.5 }],
    ["missing quantity", { price: 30 }],
  ])("rejects %s", (_label, item) => {
    expect(() => calculateSubtotal([item])).toThrow(RangeError);
  });
});

describe("calculateDiscount", () => {
  test("no discount returns 0", () => {
    expect(calculateDiscount(80, null)).toBe(0);
    expect(calculateDiscount(80, undefined)).toBe(0);
  });

  test("percent discount", () => {
    expect(calculateDiscount(80, { type: "percent", value: 10 })).toBe(8);
  });

  test("0% and 100% edges", () => {
    expect(calculateDiscount(80, { type: "percent", value: 0 })).toBe(0);
    expect(calculateDiscount(80, { type: "percent", value: 100 })).toBe(80);
  });

  test("rounds percent discount to the nearest paisa", () => {
    expect(calculateDiscount(99.99, { type: "percent", value: 10 })).toBe(10);
  });

  test("flat discount", () => {
    expect(calculateDiscount(80, { type: "flat", value: 50 })).toBe(50);
  });

  test("flat discount is capped at the subtotal", () => {
    expect(calculateDiscount(80, { type: "flat", value: 200 })).toBe(80);
  });

  test.each([
    ["percent above 100", { type: "percent", value: 101 }],
    ["negative percent", { type: "percent", value: -1 }],
    ["negative flat amount", { type: "flat", value: -5 }],
  ])("rejects %s", (_label, discount) => {
    expect(() => calculateDiscount(80, discount)).toThrow(RangeError);
  });

  test("rejects an unknown discount type", () => {
    expect(() => calculateDiscount(80, { type: "coupon", value: 5 })).toThrow(TypeError);
  });

  test("rejects a negative subtotal", () => {
    expect(() => calculateDiscount(-1, null)).toThrow(RangeError);
  });
});

describe("calculateTax", () => {
  test.each([
    [100, 5, 5],
    [80, 5, 4],
    [72, 5, 3.6],
    [100, 18, 18],
    [100, 100, 100],
    [0, 18, 0],
    [100, 0, 0],
  ])("tax on %d at %d%% is %d", (amount, rate, expected) => {
    expect(calculateTax(amount, rate)).toBe(expected);
  });

  test("rounds to the nearest paisa (99.99 at 5% = 5.00)", () => {
    expect(calculateTax(99.99, 5)).toBe(5);
  });

  test.each([
    ["negative amount", -1, 5],
    ["negative rate", 100, -1],
    ["rate above 100", 100, 101],
    ["NaN rate", 100, NaN],
  ])("rejects %s", (_label, amount, rate) => {
    expect(() => calculateTax(amount, rate)).toThrow(RangeError);
  });
});

describe("calculateBill", () => {
  const items = [
    { price: 30, quantity: 2 },
    { price: 20, quantity: 1 },
  ];

  test("applies 5% tax by default", () => {
    expect(calculateBill({ items })).toEqual({
      subtotal: 80, discount: 0, taxable: 80, tax: 4, total: 84,
    });
  });

  test("percent discount is applied before tax", () => {
    expect(calculateBill({ items, discount: { type: "percent", value: 10 } })).toEqual({
      subtotal: 80, discount: 8, taxable: 72, tax: 3.6, total: 75.6,
    });
  });

  test("flat discount", () => {
    expect(calculateBill({ items, discount: { type: "flat", value: 30 } })).toEqual({
      subtotal: 80, discount: 30, taxable: 50, tax: 2.5, total: 52.5,
    });
  });

  test("a discount bigger than the subtotal gives a zero bill, never negative", () => {
    expect(calculateBill({ items, discount: { type: "flat", value: 100 } })).toEqual({
      subtotal: 80, discount: 80, taxable: 0, tax: 0, total: 0,
    });
  });

  test("tax is charged on the discounted amount, not the subtotal", () => {
    const bill = calculateBill({ items, discount: { type: "percent", value: 50 } });
    expect(bill.tax).toBeLessThan(calculateTax(bill.subtotal, 5));
  });

  test("custom 18% tax rate", () => {
    expect(calculateBill({ items: [{ price: 100, quantity: 1 }], taxRate: 18 })).toEqual({
      subtotal: 100, discount: 0, taxable: 100, tax: 18, total: 118,
    });
  });

  test("0% tax leaves the total equal to the subtotal", () => {
    expect(calculateBill({ items: [{ price: 30, quantity: 2 }], taxRate: 0 }).total).toBe(60);
  });

  test("empty cart gives an all-zero bill", () => {
    expect(calculateBill({ items: [] })).toEqual({
      subtotal: 0, discount: 0, taxable: 0, tax: 0, total: 0,
    });
  });

  test("rounds tax correctly on awkward amounts (33.33 x 3)", () => {
    expect(calculateBill({ items: [{ price: 33.33, quantity: 3 }] })).toEqual({
      subtotal: 99.99, discount: 0, taxable: 99.99, tax: 5, total: 104.99,
    });
  });

  test("passes invalid input through as errors", () => {
    expect(() => calculateBill({ items, taxRate: 150 })).toThrow(RangeError);
    expect(() => calculateBill({ items: "nope" })).toThrow(TypeError);
  });
});

describe("splitBill", () => {
  test("splits evenly when possible", () => {
    expect(splitBill(100, 4)).toEqual([25, 25, 25, 25]);
  });

  test("gives the leftover paisa to the first person (100 / 3)", () => {
    expect(splitBill(100, 3)).toEqual([33.34, 33.33, 33.33]);
  });

  test("one person pays everything", () => {
    expect(splitBill(84, 1)).toEqual([84]);
  });

  test("zero total gives zero shares", () => {
    expect(splitBill(0, 3)).toEqual([0, 0, 0]);
  });

  test("one paisa split three ways", () => {
    expect(splitBill(0.01, 3)).toEqual([0.01, 0, 0]);
  });

  test.each([84, 75.6, 104.99, 0.07, 1000, 99.99])(
    "shares always add up to the total exactly (%d)",
    (total) => {
      for (let people = 1; people <= 7; people++) {
        const shares = splitBill(total, people);
        const sum = shares.reduce((s, share) => s + paise(share), 0);
        expect(shares).toHaveLength(people);
        expect(sum).toBe(paise(total));
        expect(Math.max(...shares.map(paise)) - Math.min(...shares.map(paise))).toBeLessThanOrEqual(1);
      }
    }
  );

  test.each([0, -2, 2.5, NaN, "3"])("rejects %p people", (people) => {
    expect(() => splitBill(100, people)).toThrow(RangeError);
  });

  test("rejects a negative total", () => {
    expect(() => splitBill(-1, 2)).toThrow(RangeError);
  });
});