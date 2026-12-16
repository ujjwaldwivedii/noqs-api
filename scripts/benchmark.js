const fs = require("fs");
const path = require("path");
const { performance } = require("perf_hooks");

const BASE = process.env.BASE_URL || "http://localhost:3000";
const label = process.argv[2] || "run";
const total = Number(process.argv[3]) || 2000;
const WARMUP = 50;

const round = (n) => Math.round(n * 1000) / 1000;
const percentile = (sorted, p) =>
  sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];

async function hit() {
  const res = await fetch(`${BASE}/api/menu`);
  await res.arrayBuffer();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

async function main() {
  for (let i = 0; i < WARMUP; i++) await hit();

  const times = [];
  const started = performance.now();
  for (let i = 0; i < total; i++) {
    const t0 = performance.now();
    await hit();
    times.push(performance.now() - t0);
  }
  const seconds = (performance.now() - started) / 1000;

  const sorted = [...times].sort((a, b) => a - b);
  const result = {
    label,
    requests: total,
    avgMs: round(times.reduce((s, t) => s + t, 0) / total),
    p50Ms: round(percentile(sorted, 50)),
    p95Ms: round(percentile(sorted, 95)),
    p99Ms: round(percentile(sorted, 99)),
    maxMs: round(sorted[sorted.length - 1]),
    requestsPerSecond: Math.round(total / seconds),
    date: new Date().toISOString(),
  };

  console.log("\nClient-side results (what a caller experiences):");
  console.table([result]);

  fs.mkdirSync("benchmarks", { recursive: true });
  fs.writeFileSync(path.join("benchmarks", `${label}.json`), JSON.stringify(result, null, 2));
  console.log(`Saved benchmarks/${label}.json`);

  const metrics = await (await fetch(`${BASE}/api/metrics`)).json();
  console.log("\nServer-side timings (inside the API):");
  console.log(JSON.stringify(metrics, null, 2));
}

main().catch((error) => {
  console.error("Benchmark failed:", error.message);
  process.exit(1);
});