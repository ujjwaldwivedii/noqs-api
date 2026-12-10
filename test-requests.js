const BASE = "http://localhost:3000";

async function main() {
  const created = await fetch(`${BASE}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerName: "Asha",
      phone: "9876543210",
      branchId: "LKO-01",
      items: [
        { productId: 1, quantity: 2 },
        { productId: 3, quantity: 1 },
      ],
    }),
  });
  const order = await created.json();
  console.log("POST ->", created.status, order);

  const updated = await fetch(`${BASE}/api/orders/${order.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "preparing" }),
  });
  console.log("PUT  ->", updated.status, await updated.json());
}

main();