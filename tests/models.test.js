const fs = require("fs");
const path = require("path");

const SCHEMA = fs.readFileSync(path.join(__dirname, "../db/schema.sql"), "utf8");
const SEED = fs.readFileSync(path.join(__dirname, "../db/seed.sql"), "utf8");

let db, menuModel, branchModel, orderModel;
beforeEach(() => {
  jest.resetModules(); 
  db = require("../db/connection");
  db.exec(SCHEMA);
  db.exec(SEED);
  menuModel = require("../models/menuModel");
  branchModel = require("../models/branchModel");
  orderModel = require("../models/orderModel");
});

afterEach(() => {
  db.close();
});

const count = (table) => {
  const queries = {
    orders: "SELECT COUNT(*) AS n FROM orders",
    order_items: "SELECT COUNT(*) AS n FROM order_items",
    menu_items: "SELECT COUNT(*) AS n FROM menu_items",
  };
  return db.prepare(queries[table]).get().n;
};

const validOrder = {
  customerName: "Asha",
  phone: "9876543210",
  branchId: "LKO-01",
  items: [
    { productId: 1, quantity: 2 },
    { productId: 3, quantity: 1 },
  ],
};

describe("test isolation", () => {
  test("uses an in-memory database, never the real file", () => {
    expect(process.env.DB_PATH).toBe(":memory:");
    expect(db.memory).toBe(true);
  });

  test("each test starts with the same clean data (part 1: write)", () => {
    orderModel.create(validOrder);
    expect(count("orders")).toBe(1);
  });

  test("each test starts with the same clean data (part 2: nothing left over)", () => {
    expect(count("orders")).toBe(0);
  });
});

describe("schema", () => {
  test("seed data is loaded", () => {
    expect(count("menu_items")).toBe(8);
  });

  test("the compound index exists", () => {
    const row = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name = ?")
      .get("idx_orders_branch_status");
    expect(row).toBeDefined();
  });

  test("the branch + status lookup uses the compound index", () => {
    const plan = db
      .prepare("EXPLAIN QUERY PLAN SELECT order_id FROM orders WHERE branch_id = ? AND order_status = ?")
      .all(1, "ready");
    expect(plan.map((p) => p.detail).join(" ")).toMatch(/idx_orders_branch_status/);
  });

  test("foreign keys reject an order for a branch that does not exist", () => {
    expect(() =>
      db
        .prepare("INSERT INTO orders (branch_id, customer_name, phone, total_amount) VALUES (?, ?, ?, ?)")
        .run(999, "Ghost", "9876543210", 10)
    ).toThrow(/FOREIGN KEY/);
  });

  test("a CHECK constraint rejects a negative total", () => {
    expect(() =>
      db
        .prepare("INSERT INTO orders (branch_id, customer_name, phone, total_amount) VALUES (?, ?, ?, ?)")
        .run(1, "Asha", "9876543210", -5)
    ).toThrow(/CHECK/);
  });
});

describe("menuModel", () => {
  test("getAll returns every item with the right shape", () => {
    const items = menuModel.getAll();
    expect(items).toHaveLength(8);
    expect(items[0]).toEqual({
      id: 1,
      category: "Snacks",
      name: "Crispy Samosa",
      description: expect.any(String),
      image: "/images/samosa.jpg",
      price: 30,
    });
  });

  test("getAll is ordered by id", () => {
    const ids = menuModel.getAll().map((i) => i.id);
    expect(ids).toEqual([...ids].sort((a, b) => a - b));
  });

  test("findById returns one item", () => {
    expect(menuModel.findById(3).name).toBe("Masala Chai");
  });

  test("findById returns undefined for an unknown id", () => {
    expect(menuModel.findById(999)).toBeUndefined();
  });

  test("findById treats an injection string as a plain value", () => {
    expect(menuModel.findById("1 OR 1=1")).toBeUndefined();
  });
});

describe("branchModel", () => {
  test("finds an open branch by its code", () => {
    expect(branchModel.findActiveByCode("LKO-01")).toMatchObject({
      branch_code: "LKO-01",
      city: "Lucknow",
    });
  });

  test("returns undefined for an unknown code", () => {
    expect(branchModel.findActiveByCode("FAKE-99")).toBeUndefined();
  });

  test("ignores a closed branch", () => {
    db.prepare("UPDATE branches SET is_active = 0 WHERE branch_code = ?").run("LKO-01");
    expect(branchModel.findActiveByCode("LKO-01")).toBeUndefined();
  });

  test("treats an injection string as a plain value", () => {
    expect(branchModel.findActiveByCode("LKO-01' OR '1'='1")).toBeUndefined();
  });
});

describe("orderModel.create", () => {
  test("creates an order with the right shape", () => {
    expect(orderModel.create(validOrder)).toEqual({
      id: "NQ1001",
      customerName: "Asha",
      phone: "9876543210",
      branchId: "LKO-01",
      items: [
        { productId: 1, name: "Crispy Samosa", price: 30, quantity: 2 },
        { productId: 3, name: "Masala Chai", price: 20, quantity: 1 },
      ],
      total: 80,
      status: "placed",
      createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/),
      updatedAt: null,
    });
  });

  test("order numbers count up", () => {
    expect(orderModel.create(validOrder).id).toBe("NQ1001");
    expect(orderModel.create(validOrder).id).toBe("NQ1002");
  });

  test("saves the order and its items to the tables", () => {
    orderModel.create(validOrder);
    expect(count("orders")).toBe(1);
    expect(count("order_items")).toBe(2);
  });

  test("the total always comes from database prices", () => {
    db.prepare("UPDATE menu_items SET price = ? WHERE item_id = ?").run(35, 1);
    expect(orderModel.create(validOrder).total).toBe(2 * 35 + 20);
  });

  test("an order keeps the price it was bought at, even if the menu changes later", () => {
    const order = orderModel.create(validOrder);
    db.prepare("UPDATE menu_items SET price = ? WHERE item_id = ?").run(99, 1);
    expect(orderModel.findById(order.id).items[0].price).toBe(30);
  });

  test("trims spaces from the name and branch code", () => {
    const order = orderModel.create({ ...validOrder, customerName: "  Asha  ", branchId: " LKO-01 " });
    expect(order.customerName).toBe("Asha");
    expect(order.branchId).toBe("LKO-01");
  });

  test("a dangerous customer name is stored as plain text and the table survives", () => {
    const nasty = "Robert'); DROP TABLE orders;--";
    const order = orderModel.create({ ...validOrder, customerName: nasty });
    expect(orderModel.findById(order.id).customerName).toBe(nasty);
    expect(count("orders")).toBe(1);
  });

  test("a failure half-way rolls everything back (transaction)", () => {
    
    expect(() =>
      orderModel.create({ ...validOrder, items: [{ productId: 1, quantity: 0 }] })
    ).toThrow();
    expect(count("orders")).toBe(0);
    expect(count("order_items")).toBe(0);
  });

  test("an unknown branch saves nothing", () => {
    expect(() => orderModel.create({ ...validOrder, branchId: "FAKE-99" })).toThrow();
    expect(count("orders")).toBe(0);
  });

  test("an unknown product saves nothing", () => {
    expect(() =>
      orderModel.create({ ...validOrder, items: [{ productId: 999, quantity: 1 }] })
    ).toThrow();
    expect(count("orders")).toBe(0);
  });
});

describe("orderModel.findById", () => {
  test("finds an existing order", () => {
    const created = orderModel.create(validOrder);
    expect(orderModel.findById(created.id)).toEqual(created);
  });

  test.each(["NQ9999", "1001", "nq1001", "", "NQ", "NQ1001 OR 1=1", "NQ1001; DROP TABLE orders"])(
    "returns null for %p",
    (id) => {
      orderModel.create(validOrder);
      expect(orderModel.findById(id)).toBeNull();
    }
  );

  test("returns null for a number that is too large to be safe", () => {
    expect(orderModel.findById("NQ99999999999999999999")).toBeNull();
  });
});

describe("orderModel.updateStatus", () => {
  test("changes the status and records the update time", () => {
    const created = orderModel.create(validOrder);
    const updated = orderModel.updateStatus(created.id, "ready");
    expect(updated.status).toBe("ready");
    expect(updated.updatedAt).not.toBeNull();
    expect(orderModel.findById(created.id).status).toBe("ready");
  });

  test.each(["placed", "preparing", "ready", "completed", "cancelled"])("accepts %s", (status) => {
    const created = orderModel.create(validOrder);
    expect(orderModel.updateStatus(created.id, status).status).toBe(status);
  });

  test("returns null for an unknown order", () => {
    expect(orderModel.updateStatus("NQ9999", "ready")).toBeNull();
  });

  test("returns null for a malformed id", () => {
    expect(orderModel.updateStatus("not-an-id", "ready")).toBeNull();
  });

  test("the database itself rejects an invalid status", () => {
    const created = orderModel.create(validOrder);
    expect(() => orderModel.updateStatus(created.id, "flying")).toThrow(/CHECK/);
  });

  test("an injection attempt in the status changes nothing and the table survives", () => {
    const created = orderModel.create(validOrder);
    expect(() => orderModel.updateStatus(created.id, "ready'; DROP TABLE orders;--")).toThrow();
    expect(orderModel.findById(created.id).status).toBe("placed");
    expect(count("orders")).toBe(1);
  });

  test("only the targeted order changes", () => {
    const a = orderModel.create(validOrder);
    const b = orderModel.create(validOrder);
    orderModel.updateStatus(a.id, "cancelled");
    expect(orderModel.findById(b.id).status).toBe("placed");
  });
});
describe("menuModel.updatePrice", () => {
  test("changes the price and returns the updated item", () => {
    expect(menuModel.updatePrice(1, 35)).toMatchObject({ id: 1, name: "Crispy Samosa", price: 35 });
    expect(menuModel.findById(1).price).toBe(35);
  });

  test("getAll shows the new price afterwards", () => {
    menuModel.updatePrice(1, 35);
    expect(menuModel.getAll()[0].price).toBe(35);
  });

  test("only the chosen item changes", () => {
    menuModel.updatePrice(1, 35);
    expect(menuModel.findById(3).price).toBe(20);
  });

  test("returns undefined for an unknown id", () => {
    expect(menuModel.updatePrice(999, 35)).toBeUndefined();
  });

  test("an injection string as id changes nothing", () => {
    expect(menuModel.updatePrice("1 OR 1=1", 1)).toBeUndefined();
    expect(menuModel.getAll().map((i) => i.price)).toEqual([30, 120, 20, 80, 60, 150, 100, 90]);
  });

  test("the database rejects a negative price", () => {
    expect(() => menuModel.updatePrice(1, -5)).toThrow(/CHECK/);
  });
});