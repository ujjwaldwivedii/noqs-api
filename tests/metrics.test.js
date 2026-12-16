const metrics = require("../utils/metrics");
const { timed } = require("../utils/timing");

beforeEach(() => metrics.reset());

describe("metrics", () => {
  test("summarises samples: count, min, max, average and percentiles", () => {
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((ms) => metrics.record("x", ms));
    expect(metrics.snapshot().x).toMatchObject({
      count: 10, minMs: 1, maxMs: 10, avgMs: 5.5, p50Ms: 5, p95Ms: 10,
    });
  });

  test("keeps separate labels apart", () => {
    metrics.record("a", 1);
    metrics.record("b", 2);
    expect(Object.keys(metrics.snapshot()).sort()).toEqual(["a", "b"]);
  });

  test("reset clears everything", () => {
    metrics.record("a", 1);
    metrics.reset();
    expect(metrics.snapshot()).toEqual({});
  });
});

describe("timed", () => {
  test("returns the function's result and records one sample", () => {
    const add = timed("add", (a, b) => a + b);
    expect(add(1, 2)).toBe(3);
    expect(metrics.snapshot().add.count).toBe(1);
  });

  test("still records the time when the function throws", () => {
    const boom = timed("boom", () => {
      throw new Error("x");
    });
    expect(() => boom()).toThrow("x");
    expect(metrics.snapshot().boom.count).toBe(1);
  });
});