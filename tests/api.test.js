jest.mock("../models/menuModel", () => ({
  getAll: jest.fn(),
  findById: jest.fn(),
  updatePrice: jest.fn(),
}));
jest.mock("../models/branchModel", () => ({
  findActiveByCode: jest.fn(),
}));
jest.mock("../models/orderModel", () => ({
  create: jest.fn(),
  findById: jest.fn(),
  updateStatus: jest.fn(),
}));

delete process.env.ALLOWED_ORIGINS; 
const app = require("../app");
const menuModel = require("../models/menuModel");
const branchModel = require("../models/branchModel");
const orderModel = require("../models/orderModel");
const cache = require("../cache");
const request = require("supertest");
const MENU = [
  { id: 1, category: "Snacks", name: "Crispy Samosa", description: "Potato and pea filling.", image: "/images/samosa.jpg", price: 30 },
  { id: 3, category: "Drinks", name: "Masala Chai", description: "Hot spiced tea.", image: "/images/tea.jpg", price: 20 },
];

const validBody = {
  customerName: "Asha",
  phone: "9876543210",
  branchId: "LKO-01",
  items: [
    { productId: 1, quantity: 2 },
    { productId: 3, quantity: 1 },
  ],
};

const fakeOrder = {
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
  createdAt: "2026-12-14 10:00:00",
  updatedAt: null,
};

beforeEach(async () => {
  await cache.flush();
  jest.resetAllMocks();
  menuModel.getAll.mockReturnValue(MENU);
  menuModel.findById.mockImplementation((id) => MENU.find((m) => m.id === id));
  branchModel.findActiveByCode.mockImplementation((code) =>
    code === "LKO-01" ? { branch_id: 1, branch_code: "LKO-01" } : undefined
  );
});

describe("GET /", () => {
  test("responds 200 with a JSON message", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(res.body).toEqual({ message: "NoQs API is running" });
  });
});

describe("GET /api/menu", () => {
  test("responds 200 with JSON", async () => {
    const res = await request(app).get("/api/menu");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/json/);
  });

  test("returns the menu items with the right shape", async () => {
    const res = await request(app).get("/api/menu");
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(2);
    for (const item of res.body) {
      expect(item).toEqual({
        id: expect.any(Number),
        category: expect.any(String),
        name: expect.any(String),
        description: expect.any(String),
        image: expect.any(String),
        price: expect.any(Number),
      });
    }
  });

  test("reads the menu from the model exactly once", async () => {
    await request(app).get("/api/menu");
    expect(menuModel.getAll).toHaveBeenCalledTimes(1);
  });
});

describe("unknown routes", () => {
  test("GET /nothing responds 404 with a JSON error", async () => {
    const res = await request(app).get("/nothing");
    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(res.body).toEqual({ error: "Route not found" });
  });
});

describe("POST /api/orders", () => {
  test("a valid order responds 201 with the created order", async () => {
    orderModel.create.mockReturnValue(fakeOrder);

    const res = await request(app).post("/api/orders").send(validBody);

    expect(res.status).toBe(201);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(res.body).toEqual({
      id: expect.stringMatching(/^NQ\d+$/),
      customerName: "Asha",
      phone: "9876543210",
      branchId: "LKO-01",
      items: expect.any(Array),
      total: expect.any(Number),
      status: "placed",
      createdAt: expect.any(String),
      updatedAt: null,
    });
  });

  test("hands the validated body to the model once", async () => {
    orderModel.create.mockReturnValue(fakeOrder);
    await request(app).post("/api/orders").send(validBody);
    expect(orderModel.create).toHaveBeenCalledTimes(1);
    expect(orderModel.create).toHaveBeenCalledWith(validBody);
  });

  test.each([
    ["missing customerName", { ...validBody, customerName: undefined }, "customerName"],
    ["one-letter customerName", { ...validBody, customerName: "A" }, "customerName"],
    ["missing phone", { ...validBody, phone: undefined }, "phone"],
    ["short phone", { ...validBody, phone: "123" }, "phone"],
    ["letters in phone", { ...validBody, phone: "98765abcde" }, "phone"],
    ["missing branchId", { ...validBody, branchId: undefined }, "branchId"],
    ["unknown branchId", { ...validBody, branchId: "FAKE-99" }, "branchId"],
    ["empty items", { ...validBody, items: [] }, "items"],
    ["items not an array", { ...validBody, items: "pizza" }, "items"],
    ["unknown product", { ...validBody, items: [{ productId: 99, quantity: 1 }] }, "productId"],
    ["quantity 0", { ...validBody, items: [{ productId: 1, quantity: 0 }] }, "quantity"],
    ["quantity 21", { ...validBody, items: [{ productId: 1, quantity: 21 }] }, "quantity"],
    ["fractional quantity", { ...validBody, items: [{ productId: 1, quantity: 1.5 }] }, "quantity"],
    ["SQL injection in branchId", { ...validBody, branchId: "LKO-01' OR '1'='1" }, "branchId"],
  ])("%s responds 400 and never reaches the model", async (_label, body, field) => {
    const res = await request(app).post("/api/orders").send(body);

    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(res.body.error).toBe("Bad Request");
    expect(Array.isArray(res.body.details)).toBe(true);
    expect(res.body.details.join(" ")).toContain(field);
    expect(orderModel.create).not.toHaveBeenCalled();
  });

  test("an empty object reports every missing field at once", async () => {
    const res = await request(app).post("/api/orders").send({});
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThanOrEqual(4);
  });

  test("a request with no body responds 400", async () => {
    const res = await request(app).post("/api/orders");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Bad Request");
  });

  test("a JSON array instead of an object responds 400", async () => {
    const res = await request(app).post("/api/orders").send([validBody]);
    expect(res.status).toBe(400);
  });

  test("malformed JSON responds 400", async () => {
    const res = await request(app)
      .post("/api/orders")
      .set("Content-Type", "application/json")
      .send("{ not json");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Bad Request", details: ["Malformed JSON"] });
  });

  test("a model crash responds 500 without leaking details", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    orderModel.create.mockImplementation(() => {
      throw new Error("database exploded: secret internals");
    });

    const res = await request(app).post("/api/orders").send(validBody);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Internal Server Error" });
    expect(JSON.stringify(res.body)).not.toContain("secret");
    spy.mockRestore();
  });
});

describe("PUT /api/orders/:id", () => {
  test("a valid status update responds 200 with the order", async () => {
    orderModel.updateStatus.mockReturnValue({ ...fakeOrder, status: "ready" });

    const res = await request(app).put("/api/orders/NQ1001").send({ status: "ready" });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(res.body.id).toBe("NQ1001");
    expect(res.body.status).toBe("ready");
    expect(orderModel.updateStatus).toHaveBeenCalledWith("NQ1001", "ready");
  });

  test.each(["placed", "preparing", "ready", "completed", "cancelled"])(
    "accepts the status %s",
    async (status) => {
      orderModel.updateStatus.mockReturnValue({ ...fakeOrder, status });
      const res = await request(app).put("/api/orders/NQ1001").send({ status });
      expect(res.status).toBe(200);
    }
  );

  test.each([
    ["an unknown status", { status: "flying" }],
    ["a missing status", {}],
    ["a numeric status", { status: 5 }],
    ["an injection attempt", { status: "ready'; DROP TABLE orders;--" }],
  ])("%s responds 400 and never reaches the model", async (_label, body) => {
    const res = await request(app).put("/api/orders/NQ1001").send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Bad Request");
    expect(orderModel.updateStatus).not.toHaveBeenCalled();
  });

  test("a request with no body responds 400", async () => {
    const res = await request(app).put("/api/orders/NQ1001");
    expect(res.status).toBe(400);
  });

  test("an unknown order responds 404", async () => {
    orderModel.updateStatus.mockReturnValue(null);

    const res = await request(app).put("/api/orders/NQ9999").send({ status: "ready" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Order not found" });
  });
});

describe("CORS", () => {
  const ALLOWED = "https://ujjwaldwivedii.github.io";

  test("an allowed origin gets the Access-Control-Allow-Origin header", async () => {
    const res = await request(app).get("/api/menu").set("Origin", ALLOWED);
    expect(res.status).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBe(ALLOWED);
  });

  test("the local dev origin is allowed too", async () => {
    const res = await request(app).get("/api/menu").set("Origin", "http://localhost:5173");
    expect(res.status).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  test("an unknown origin gets 403 and no data", async () => {
    const res = await request(app).get("/api/menu").set("Origin", "https://evil.example");
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "Forbidden", details: ["Origin not allowed"] });
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
    expect(menuModel.getAll).not.toHaveBeenCalled();
  });

  test("a blocked origin cannot create an order either", async () => {
    const res = await request(app)
      .post("/api/orders")
      .set("Origin", "https://evil.example")
      .send(validBody);
    expect(res.status).toBe(403);
    expect(orderModel.create).not.toHaveBeenCalled();
  });

  test("a request without an Origin header (not a browser) still works", async () => {
    const res = await request(app).get("/api/menu");
    expect(res.status).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  test("a preflight from an allowed origin responds 204 with the allowed methods", async () => {
    const res = await request(app)
      .options("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "content-type");

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(res.headers["access-control-allow-methods"]).toContain("POST");
    expect(res.headers["access-control-allow-headers"]).toMatch(/content-type/i);
  });

  test("a preflight from an unknown origin responds 403", async () => {
    const res = await request(app)
      .options("/api/orders")
      .set("Origin", "https://evil.example")
      .set("Access-Control-Request-Method", "POST");
    expect(res.status).toBe(403);
  });
});
describe("PUT /api/menu/:id", () => {
  const getFirst = async () => {
    const res = await request(app).get("/api/menu");
    return { cache: res.headers["x-cache"], price: res.body[0].price };
  };

  test("updates the price and returns the item", async () => {
    menuModel.updatePrice.mockReturnValue({ ...MENU[0], price: 35 });

    const res = await request(app).put("/api/menu/1").send({ price: 35 });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(res.body).toMatchObject({ id: 1, price: 35 });
    expect(menuModel.updatePrice).toHaveBeenCalledWith(1, 35);
  });

  test("GET /api/menu is cached: a miss, then a hit", async () => {
    expect(await getFirst()).toEqual({ cache: "MISS", price: 30 });
    expect(await getFirst()).toEqual({ cache: "HIT", price: 30 });
    expect(menuModel.getAll).toHaveBeenCalledTimes(1);
  });

  test("without invalidation the cache would keep serving the old price", async () => {
    await getFirst();
    menuModel.getAll.mockReturnValue([{ ...MENU[0], price: 99 }, MENU[1]]);
    expect(await getFirst()).toEqual({ cache: "HIT", price: 30 });
  });

  test("a successful update invalidates the cache, so the next read is fresh", async () => {
    expect(await getFirst()).toEqual({ cache: "MISS", price: 30 });
    expect(await getFirst()).toEqual({ cache: "HIT", price: 30 });

    menuModel.updatePrice.mockReturnValue({ ...MENU[0], price: 35 });
    menuModel.getAll.mockReturnValue([{ ...MENU[0], price: 35 }, MENU[1]]);
    expect((await request(app).put("/api/menu/1").send({ price: 35 })).status).toBe(200);

    expect(await getFirst()).toEqual({ cache: "MISS", price: 35 });
    expect(await getFirst()).toEqual({ cache: "HIT", price: 35 });
  });

  test.each([
    ["a missing price", {}],
    ["a negative price", { price: -5 }],
    ["a text price", { price: "35" }],
    ["a fractional price", { price: 12.5 }],
    ["a huge price", { price: 100001 }],
    ["an injection attempt", { price: "1; DROP TABLE menu_items" }],
  ])("%s responds 400 and never reaches the model", async (_label, body) => {
    const res = await request(app).put("/api/menu/1").send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Bad Request");
    expect(menuModel.updatePrice).not.toHaveBeenCalled();
  });

  test("an unknown item responds 404 and leaves the cache alone", async () => {
    await getFirst();
    menuModel.updatePrice.mockReturnValue(undefined);

    const res = await request(app).put("/api/menu/999").send({ price: 40 });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Menu item not found" });
    expect((await getFirst()).cache).toBe("HIT");
  });

  test.each(["abc", "1%20OR%201=1", "-1", "1.5"])("the id %p responds 404 without touching the model", async (id) => {
    const res = await request(app).put(`/api/menu/${id}`).send({ price: 40 });
    expect(res.status).toBe(404);
    expect(menuModel.updatePrice).not.toHaveBeenCalled();
  });
});

describe("GET /api/metrics", () => {
  test("returns timing and cache statistics", async () => {
    await request(app).get("/api/menu");
    const res = await request(app).get("/api/metrics");

    expect(res.status).toBe(200);
    expect(res.body.timings["http GET /api/menu"].count).toBeGreaterThanOrEqual(1);
    expect(res.body.cache).toEqual(
      expect.objectContaining({
        hits: expect.any(Number),
        misses: expect.any(Number),
        ttlSeconds: expect.any(Number),
      })
    );
  });
});