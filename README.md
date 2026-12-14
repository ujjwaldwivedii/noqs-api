# NoQs API

A REST API for NoQs, a scan-and-order food service. Built with Node.js, Express
and SQLite (better-sqlite3), using the MVC pattern.

**Repository:** https://github.com/ujjwaldwivedii/noqs-api
**Front end:** https://github.com/ujjwaldwivedii/noqs-react

## Endpoints

| Method | Path | Description | Success |
|---|---|---|---|
| GET | `/api/menu` | Returns the menu from the database | 200 |
| POST | `/api/orders` | Creates an order | 201 |
| PUT | `/api/orders/:id` | Updates an order's status | 200 |

Errors: `400` invalid data, `403` origin not allowed, `404` unknown order or route,
`500` server error.

### Create an order

```json
{
  "customerName": "Asha",
  "phone": "9876543210",
  "branchId": "LKO-01",
  "items": [{ "productId": 1, "quantity": 2 }]
}
```

### Update an order

```json
{ "status": "preparing" }
```

Allowed statuses: `placed`, `preparing`, `ready`, `completed`, `cancelled`.

## Run locally

```
npm install
npm run db:setup
npm start
```

The server runs at http://localhost:3000.
`npm run db:setup` rebuilds the database and **erases existing orders**.

## Database

`db/schema.sql` defines `merchants`, `branches`, `menu_items`, `orders` and
`order_items`, with primary keys, foreign keys, CHECK constraints and a compound
index on `orders (branch_id, order_status)`. `db/seed.sql` adds sample data.
An order and its items are saved in one transaction.

## Security

- **SQL injection:** request values reach SQL only through `?` placeholders.
  `test-injection.js` sends injection attempts to check this.
- **Validation:** `middleware/validateOrder.js` rejects invalid request bodies,
  including unknown products and closed or unknown branches.
- **Prices:** the server reads prices from the database, not from the client.
- **CORS:** `config/cors.js` allows `http://localhost:5173` and
  `https://ujjwaldwivedii.github.io`. Other browser origins get 403.
  CORS cannot restrict by sub-folder, and it is not a login system.

## Project structure

```
config/        CORS settings
controllers/   request handling
db/            schema, sample data, setup and connection
middleware/    validation and error handling
models/        database queries
routes/        URL mapping
app.js         builds the Express app
server.js      starts the server
```

## Tests

With the server running:

```
node test-validation.js
node test-injection.js
```

## Limitations

The API and database run locally and are not hosted. There is no authentication yet.