const BASE = process.env.BASE_URL || "http://localhost:3000";
const TIMEOUT_MS = 5000;

function call(path, options = {}) {
  return fetch(BASE + path, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

async function readMenu(label) {
  const res = await call("/api/menu");
  const menu = await res.json();
  const cache = res.headers.get("x-cache") ?? "none";
  console.log(`${label.padEnd(34)} X-Cache: ${cache.padEnd(4)}  samosa price: ${menu[0].price}`);
}

async function setPrice(price) {
  const res = await call("/api/menu/1", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ price }),
  });
  console.log(`PUT /api/menu/1 { price: ${price} }`.padEnd(34) + ` -> ${res.status}`);
  if (!res.ok) throw new Error(`PUT failed with status ${res.status}`);
}

async function main() {
  console.log(`Running against ${BASE} ...`);
  await setPrice(30);
  await readMenu("1. first read");
  await readMenu("2. second read");
  await setPrice(35);
  await readMenu("3. read right after the update");
  await readMenu("4. read again");
  await setPrice(30);
  await readMenu("5. read after restoring the price");
  console.log("Done.");
}

main().catch((error) => {
  if (error.name === "TimeoutError") {
    console.error(`Timed out after ${TIMEOUT_MS / 1000}s: the server did not answer. Is it running?`);
  } else {
    console.error("Failed:", error.message);
  }
  process.exit(1);
});