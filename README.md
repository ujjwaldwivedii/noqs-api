# NoQs API

A REST API for NoQs, a scan-and-order food service. Built with Node.js, Express
and SQLite (better-sqlite3), using the MVC pattern.

**Repository:** https://github.com/ujjwaldwivedii/noqs-api
**Front end:** https://github.com/ujjwaldwivedii/noqs-react

## Endpoints

| Method | Path | Description | Success |
|---|---|---|---|
| GET | `/api/menu` | Returns the menu (cached) | 200 |
| PUT | `/api/menu/:id` | Updates a price and invalidates the cache | 200 |
| POST | `/api/orders` | Creates an order | 201 |
| PUT | `/api/orders/:id` | Updates an order's status | 200 |
| GET | `/api/metrics` | Request timings and cache statistics | 200 |

Errors: `400` invalid data, `403` origin not allowed, `404` unknown item, order or route,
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

### Update a menu price

```json
{ "price": 35 }
```

The price must be a whole number of rupees from 0 to 100000.

## Run locally

```
npm install
npm run db:setup
npm start
```

The server runs at http://localhost:3000.
`npm run db:setup` rebuilds the database and **erases existing orders**.

## Caching and performance

- **Cache-aside:** `GET /api/menu` checks the cache first. On a miss it reads the database
  and stores a copy. The `X-Cache` header shows `HIT` or `MISS`.
- **TTL:** entries expire after 60 seconds (`CACHE_TTL_SECONDS`).
- **Invalidation:** a price update removes the cached menu, so the new price shows at once.
- **Store:** the cache is in memory, not Redis. It is lost on restart and not shared
  between servers.
- **Profiling:** request and database timings are available at `GET /api/metrics`.

To compare direct database lookups with cached access:

```
node scripts/benchmark.js baseline 2000   # server started with CACHE_ENABLED=false
node scripts/benchmark.js cached 2000     # server started normally
node scripts/perf-report.js               # writes PERFORMANCE_REPORT.md
```

Results are in `PERFORMANCE_REPORT.md` and `benchmarks/`.

## Database

`db/schema.sql` defines `merchants`, `branches`, `menu_items`, `orders` and
`order_items`, with primary keys, foreign keys, CHECK constraints and a compound
index on `orders (branch_id, order_status)`. `db/seed.sql` adds sample data.
An order and its items are saved in one transaction.

## Security

- **SQL injection:** request values reach SQL only through `?` placeholders.
  `test-injection.js` sends injection attempts to check this.
- **Validation:** `middleware/validateOrder.js` and `middleware/validateMenu.js` reject
  invalid request bodies.
- **Prices:** orders use prices from the database, not from the client.
- **CORS:** `config/cors.js` allows `http://localhost:5173` and
  `https://ujjwaldwivedii.github.io`. Other browser origins get 403.
  CORS cannot restrict by sub-folder, and it is not a login system.

## Project structure

```
benchmarks/    benchmark results
cache/         cache-aside logic and in-memory store
config/        CORS settings
controllers/   request handling
db/            schema, sample data, setup and connection
middleware/    validation, timing and error handling
models/        database queries
routes/        URL mapping
scripts/       benchmark and report scripts
utils/         timing and metrics helpers
app.js         builds the Express app
server.js      starts the server
```

## Testing

```
npm test                 # all tests
npm run test:coverage    # with a coverage report and minimum thresholds
npm run test:report      # writes TEST_REPORT.md, the results sheet
```

| File | Type | What it checks |
|---|---|---|
| `tests/billing.test.js` | Unit | Discounts, tax, bill totals and split billing |
| `tests/api.test.js` | Integration (Supertest) | Endpoint status codes, JSON shape, validation, CORS and errors |
| `tests/models.test.js` | Database | SQL models against a fresh in-memory database |
| `tests/cache.test.js` | Unit | Hits, misses, TTL expiry, invalidation and cache failure |
| `tests/metrics.test.js` | Unit | Timing statistics |
| `tests/sanity.test.js` | Setup | The test environment works |

`tests/setupEnv.js` forces `DB_PATH=:memory:`, so tests never touch `db/noqs.db`.
`.github/workflows/test.yml` runs `npm run test:coverage` on every push and pull request.

## Limitations

The API and database run locally and are not hosted. There is no authentication yet, so
anyone who can reach the API can change prices.