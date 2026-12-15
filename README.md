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
## Testing

Run everything:

```
npm test                 # all tests
npm run test:coverage    # with a coverage report and minimum thresholds
npm run test:report      # writes TEST_REPORT.md, the results sheet
```

| File | Type | What it checks |
|---|---|---|
| `tests/billing.test.js` | Unit | Subtotal, percent and flat discounts, tax, bill totals and split billing, including rounding, zero and invalid input |
| `tests/api.test.js` | Integration (Supertest) | Every endpoint's status code, headers and JSON shape, plus validation, CORS and error handling |
| `tests/models.test.js` | Database | The real SQL models against a fresh in-memory database |
| `tests/sanity.test.js` | Setup | Jest and the test environment work |

**Billing module.** `services/billing.js` calculates subtotal, discount, tax and split
bills in whole paise to avoid floating-point errors. It is tested thoroughly but is not
wired into the order endpoint yet.

**Database isolation.** `tests/setupEnv.js` forces `DB_PATH=:memory:` so tests can never
touch `db/noqs.db`. The endpoint tests replace the models with mocks. The model tests build
a fresh in-memory database from `db/schema.sql` and `db/seed.sql` before every test, so
each test starts clean and results are repeatable.

**Pipeline.** `.github/workflows/test.yml` runs `npm run test:coverage` on every push and
pull request.

### Endpoint verification matrix

| Request | Case | Expected |
|---|---|---|
| GET /api/menu | normal | 200, JSON array of items |
| GET /nothing | unknown route | 404 |
| POST /api/orders | valid order | 201, order JSON |
| POST /api/orders | missing or invalid fields, empty items, bad quantity, unknown branch or product | 400 with all problems listed |
| POST /api/orders | no body, array body, malformed JSON | 400 |
| POST /api/orders | model failure | 500, no internal details |
| PUT /api/orders/:id | valid status | 200 |
| PUT /api/orders/:id | invalid or missing status, injection text | 400 |
| PUT /api/orders/:id | unknown order | 404 |
| any | origin not in the allow-list | 403 |
| OPTIONS /api/orders | allowed origin | 204 with CORS headers |