const BASE = "http://localhost:3000";

const goodOrder = {
  customerName: "Asha",
  phone: "9876543210",
  branchId: "LKO-01",
  items: [{ productId: 1, quantity: 1 }],
};

async function send(label, method, path, body) {
  const response = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  console.log(label);
  console.log("  ->", response.status, JSON.stringify(data.details || data.error || data.id));
  console.log();
}

async function main() {
  await send(
    "1. DROP TABLE in the customer name (expect 201: stored as harmless text)",
    "POST", "/api/orders",
    { ...goodOrder, customerName: "Robert'); DROP TABLE orders;--" }
  );
  await send(
    "2. OR '1'='1' in branchId (expect 400)",
    "POST", "/api/orders",
    { ...goodOrder, branchId: "LKO-01' OR '1'='1" }
  );
  await send(
    "3. Injection in phone (expect 400)",
    "POST", "/api/orders",
    { ...goodOrder, phone: "1' OR '1'='1" }
  );
  await send(
    "4. Injection in productId (expect 400)",
    "POST", "/api/orders",
    { ...goodOrder, items: [{ productId: "1 OR 1=1", quantity: 1 }] }
  );
  await send(
    "5. Injection in the URL id (expect 404)",
    "PUT", "/api/orders/NQ1001%20OR%201=1",
    { status: "ready" }
  );
  await send(
    "6. Injection in status (expect 400)",
    "PUT", "/api/orders/NQ1001",
    { status: "ready'; DROP TABLE orders;--" }
  );
  await send(
    "7. Orders table still works (expect 201)",
    "POST", "/api/orders",
    goodOrder
  );
}

main();