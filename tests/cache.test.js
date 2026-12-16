const MemoryStore = require("../cache/memoryStore");
const cache = require("../cache");

let clock;

beforeEach(() => {
  clock = 1_000_000;
  cache.setStore(new MemoryStore(() => clock));
});

describe("MemoryStore", () => {
  test("stores and returns a value", async () => {
    const store = new MemoryStore(() => clock);
    await store.set("k", "v", 60);
    expect(await store.get("k")).toBe("v");
  });

  test("returns null for a missing key", async () => {
    expect(await new MemoryStore().get("nothing")).toBeNull();
  });

  test("a value expires exactly after its TTL", async () => {
    const store = new MemoryStore(() => clock);
    await store.set("k", "v", 60);
    clock += 59_999;
    expect(await store.get("k")).toBe("v");
    clock += 1;
    expect(await store.get("k")).toBeNull();
    expect(store.size()).toBe(0);
  });

  test("del removes a key", async () => {
    const store = new MemoryStore(() => clock);
    await store.set("k", "v", 60);
    expect(await store.del("k")).toBe(1);
    expect(await store.get("k")).toBeNull();
    expect(await store.del("k")).toBe(0);
  });
});

describe("cache-aside (getOrSet)", () => {
  test("a miss runs the loader and the next call is a hit", async () => {
    const loader = jest.fn().mockResolvedValue({ menu: "data" });
    const first = await cache.getOrSet("menu", loader, 60);
    const second = await cache.getOrSet("menu", loader, 60);
    expect(first).toEqual({ value: { menu: "data" }, hit: false });
    expect(second).toEqual({ value: { menu: "data" }, hit: true });
    expect(loader).toHaveBeenCalledTimes(1);
  });

  test("after the TTL the loader runs again", async () => {
    const loader = jest.fn().mockResolvedValueOnce("old").mockResolvedValueOnce("new");
    expect((await cache.getOrSet("k", loader, 10)).value).toBe("old");
    clock += 10_000;
    expect(await cache.getOrSet("k", loader, 10)).toEqual({ value: "new", hit: false });
    expect(loader).toHaveBeenCalledTimes(2);
  });

  test("invalidate forces a fresh load", async () => {
    const loader = jest.fn().mockResolvedValueOnce("v1").mockResolvedValueOnce("v2");
    await cache.getOrSet("k", loader, 60);
    await cache.invalidate("k");
    expect((await cache.getOrSet("k", loader, 60)).value).toBe("v2");
  });

  test("a cached copy cannot be changed by the caller", async () => {
    const loader = jest.fn().mockResolvedValue({ price: 30 });
    const first = await cache.getOrSet("k", loader, 60);
    first.value.price = 999;
    expect((await cache.getOrSet("k", loader, 60)).value.price).toBe(30);
  });

  test("a broken cache falls back to the loader", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    cache.setStore({
      get: async () => { throw new Error("cache down"); },
      set: async () => { throw new Error("cache down"); },
      del: async () => { throw new Error("cache down"); },
      flush: async () => {},
    });
    const loader = jest.fn().mockResolvedValue("from database");
    expect(await cache.getOrSet("k", loader, 60)).toEqual({ value: "from database", hit: false });
    expect(await cache.invalidate("k")).toBe(0);
    spy.mockRestore();
  });

  test("stats count hits and misses", async () => {
    const before = cache.stats();
    const loader = jest.fn().mockResolvedValue("x");
    await cache.getOrSet("k", loader, 60);
    await cache.getOrSet("k", loader, 60);
    const after = cache.stats();
    expect(after.misses - before.misses).toBe(1);
    expect(after.hits - before.hits).toBe(1);
  });
});