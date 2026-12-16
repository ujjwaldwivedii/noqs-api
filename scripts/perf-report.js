const fs = require("fs");

const read = (name) => JSON.parse(fs.readFileSync(`benchmarks/${name}.json`, "utf8"));
const base = read("baseline");
const cached = read("cached");

if (base.server.cache.enabled !== false || cached.server.cache.enabled !== true) {
  console.error("Redo both benchmark runs: baseline with cache OFF, cached with cache ON.");
  process.exit(1);
}

const change = (a, b) => `${(((b - a) / a) * 100).toFixed(1)}%`;
const rows = [
  ["Average latency (ms)", "avgMs"],
  ["p50 (ms)", "p50Ms"],
  ["p95 (ms)", "p95Ms"],
  ["p99 (ms)", "p99Ms"],
  ["Slowest request (ms)", "maxMs"],
  ["Requests per second", "requestsPerSecond"],
];

let md = "# NoQs API: Performance Report\n\n";
md += `Endpoint: GET /api/menu, ${cached.requests} requests per run.\n\n`;
md += "| Metric | Direct database | Cached | Change |\n|---|---|---|---|\n";
for (const [name, key] of rows) {
  md += `| ${name} | ${base[key]} | ${cached[key]} | ${change(base[key], cached[key])} |\n`;
}
md += `\nCache hits: ${cached.server.cache.hits}, misses: ${cached.server.cache.misses}.\n\n`;
md += "## Notes\n\n";
md += "- Negative change is better for latency; positive is better for requests per second.\n";
md += "- The database is a local SQLite file, so caching can save very little per request.\n";
md += "- Each column is a single run, so small differences may be noise.\n";
md += "- Entries expire after 60 seconds, and a price update invalidates the cache.\n";
md += "- The cache is in memory, not Redis.\n";

fs.writeFileSync("PERFORMANCE_REPORT.md", md);
console.log("Wrote PERFORMANCE_REPORT.md");