const BASE = "http://localhost:3000";

async function send(label, method, path, body, raw = false) {
  const response = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: raw ? body : JSON.stringify(body),
  });
  const data = await response.json();
  console.log(`${label}\n  -> ${response.status}`, JSON.stringify(data.details || data.status || data.error), "\n");
}

const good = {
  customerName: "Asha",
  phone: "9876543210",
  branchId: "LKO-01",
  items: [{ productId: 1, quantity: 2 }],
};

async function main() {
  await send("1. Valid order (expect 201)", "POST", "/api/orders", good);
  await send("2. Missing customerName (expect 400)", "POST", "/api/orders", { ...good, customerName: undefined });
  await send("3. Missing branchId (expect 400)", "POST", "/api/orders", { ...good, branchId: undefined });
  await send("4. Empty items (expect 400)", "POST", "/api/orders", { ...good, items: [] });
  await send("5. Unknown product (expect 400)", "POST", "/api/orders", { ...good, items: [{ productId: 99, quantity: 1 }] });
  await send("6. Bad quantity (expect 400)", "POST", "/api/orders", { ...good, items: [{ productId: 1, quantity: 0 }] });
  await send("7. Bad phone (expect 400)", "POST", "/api/orders", { ...good, phone: "123" });
  await send("8. Empty object (expect 400, many errors)", "POST", "/api/orders", {});
  await send("9. Broken JSON (expect 400)", "POST", "/api/orders", "{ not json", true);
  await send("10. Bad status (expect 400)", "PUT", "/api/orders/NQ1001", { status: "flying" });
  await send("11. Valid status (expect 200)", "PUT", "/api/orders/NQ1001", { status: "ready" });
  await send("12. Unknown order (expect 404)", "PUT", "/api/orders/NQ9999", { status: "ready" });
}

main();