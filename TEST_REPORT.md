# NoQs API: Test Results Sheet

Generated: 2026-12-15T10:57:28.788Z

| Suites | Tests | Passed | Failed |
|---|---|---|---|
| 4 | 156 | 156 | 0 |

## tests/sanity.test.js

| Result | Test | ms |
|---|---|---|
| PASS | test setup Jest runs a test | 4 |
| PASS | test setup Jest sets NODE_ENV to 'test' | 0 |

## tests/billing.test.js

| Result | Test | ms |
|---|---|---|
| PASS | calculateSubtotal adds price x quantity for every line | 8 |
| PASS | calculateSubtotal returns 0 for an empty cart | 1 |
| PASS | calculateSubtotal avoids floating-point errors (0.1 x 3) | 0 |
| PASS | calculateSubtotal handles decimal prices (19.99 x 3) | 0 |
| PASS | calculateSubtotal rejects a non-array | 24 |
| PASS | calculateSubtotal rejects a null item | 1 |
| PASS | calculateSubtotal rejects negative price | 1 |
| PASS | calculateSubtotal rejects string price | 1 |
| PASS | calculateSubtotal rejects NaN price | 0 |
| PASS | calculateSubtotal rejects zero quantity | 1 |
| PASS | calculateSubtotal rejects fractional quantity | 0 |
| PASS | calculateSubtotal rejects missing quantity | 0 |
| PASS | calculateDiscount no discount returns 0 | 0 |
| PASS | calculateDiscount percent discount | 0 |
| PASS | calculateDiscount 0% and 100% edges | 0 |
| PASS | calculateDiscount rounds percent discount to the nearest paisa | 0 |
| PASS | calculateDiscount flat discount | 0 |
| PASS | calculateDiscount flat discount is capped at the subtotal | 0 |
| PASS | calculateDiscount rejects percent above 100 | 0 |
| PASS | calculateDiscount rejects negative percent | 1 |
| PASS | calculateDiscount rejects negative flat amount | 0 |
| PASS | calculateDiscount rejects an unknown discount type | 1 |
| PASS | calculateDiscount rejects a negative subtotal | 1 |
| PASS | calculateTax tax on 100 at 5% is 5 | 0 |
| PASS | calculateTax tax on 80 at 5% is 4 | 0 |
| PASS | calculateTax tax on 72 at 5% is 3.6 | 0 |
| PASS | calculateTax tax on 100 at 18% is 18 | 1 |
| PASS | calculateTax tax on 100 at 100% is 100 | 0 |
| PASS | calculateTax tax on 0 at 18% is 0 | 0 |
| PASS | calculateTax tax on 100 at 0% is 0 | 0 |
| PASS | calculateTax rounds to the nearest paisa (99.99 at 5% = 5.00) | 0 |
| PASS | calculateTax rejects negative amount | 1 |
| PASS | calculateTax rejects negative rate | 0 |
| PASS | calculateTax rejects rate above 100 | 1 |
| PASS | calculateTax rejects NaN rate | 0 |
| PASS | calculateBill applies 5% tax by default | 1 |
| PASS | calculateBill percent discount is applied before tax | 0 |
| PASS | calculateBill flat discount | 0 |
| PASS | calculateBill a discount bigger than the subtotal gives a zero bill, never negative | 0 |
| PASS | calculateBill tax is charged on the discounted amount, not the subtotal | 0 |
| PASS | calculateBill custom 18% tax rate | 0 |
| PASS | calculateBill 0% tax leaves the total equal to the subtotal | 0 |
| PASS | calculateBill empty cart gives an all-zero bill | 1 |
| PASS | calculateBill rounds tax correctly on awkward amounts (33.33 x 3) | 0 |
| PASS | calculateBill passes invalid input through as errors | 2 |
| PASS | splitBill splits evenly when possible | 0 |
| PASS | splitBill gives the leftover paisa to the first person (100 / 3) | 0 |
| PASS | splitBill one person pays everything | 0 |
| PASS | splitBill zero total gives zero shares | 0 |
| PASS | splitBill one paisa split three ways | 0 |
| PASS | splitBill shares always add up to the total exactly (84) | 1 |
| PASS | splitBill shares always add up to the total exactly (75.6) | 0 |
| PASS | splitBill shares always add up to the total exactly (104.99) | 1 |
| PASS | splitBill shares always add up to the total exactly (0.07) | 1 |
| PASS | splitBill shares always add up to the total exactly (1000) | 1 |
| PASS | splitBill shares always add up to the total exactly (99.99) | 1 |
| PASS | splitBill rejects 0 people | 1 |
| PASS | splitBill rejects -2 people | 0 |
| PASS | splitBill rejects 2.5 people | 1 |
| PASS | splitBill rejects NaN people | 0 |
| PASS | splitBill rejects "3" people | 0 |
| PASS | splitBill rejects a negative total | 1 |

## tests/models.test.js

| Result | Test | ms |
|---|---|---|
| PASS | test isolation uses an in-memory database, never the real file | 39 |
| PASS | test isolation each test starts with the same clean data (part 1: write) | 7 |
| PASS | test isolation each test starts with the same clean data (part 2: nothing left over) | 7 |
| PASS | schema seed data is loaded | 8 |
| PASS | schema the compound index exists | 12 |
| PASS | schema the branch + status lookup uses the compound index | 8 |
| PASS | schema foreign keys reject an order for a branch that does not exist | 25 |
| PASS | schema a CHECK constraint rejects a negative total | 7 |
| PASS | menuModel getAll returns every item with the right shape | 7 |
| PASS | menuModel getAll is ordered by id | 6 |
| PASS | menuModel findById returns one item | 6 |
| PASS | menuModel findById returns undefined for an unknown id | 6 |
| PASS | menuModel findById treats an injection string as a plain value | 8 |
| PASS | branchModel finds an open branch by its code | 6 |
| PASS | branchModel returns undefined for an unknown code | 6 |
| PASS | branchModel ignores a closed branch | 5 |
| PASS | branchModel treats an injection string as a plain value | 8 |
| PASS | orderModel.create creates an order with the right shape | 9 |
| PASS | orderModel.create order numbers count up | 6 |
| PASS | orderModel.create saves the order and its items to the tables | 6 |
| PASS | orderModel.create the total always comes from database prices | 6 |
| PASS | orderModel.create an order keeps the price it was bought at, even if the menu changes later | 6 |
| PASS | orderModel.create trims spaces from the name and branch code | 6 |
| PASS | orderModel.create a dangerous customer name is stored as plain text and the table survives | 6 |
| PASS | orderModel.create a failure half-way rolls everything back (transaction) | 8 |
| PASS | orderModel.create an unknown branch saves nothing | 6 |
| PASS | orderModel.create an unknown product saves nothing | 8 |
| PASS | orderModel.findById finds an existing order | 6 |
| PASS | orderModel.findById returns null for "NQ9999" | 5 |
| PASS | orderModel.findById returns null for "1001" | 6 |
| PASS | orderModel.findById returns null for "nq1001" | 6 |
| PASS | orderModel.findById returns null for "" | 5 |
| PASS | orderModel.findById returns null for "NQ" | 6 |
| PASS | orderModel.findById returns null for "NQ1001 OR 1=1" | 6 |
| PASS | orderModel.findById returns null for "NQ1001; DROP TABLE orders" | 5 |
| PASS | orderModel.findById returns null for a number that is too large to be safe | 5 |
| PASS | orderModel.updateStatus changes the status and records the update time | 5 |
| PASS | orderModel.updateStatus accepts placed | 5 |
| PASS | orderModel.updateStatus accepts preparing | 5 |
| PASS | orderModel.updateStatus accepts ready | 7 |
| PASS | orderModel.updateStatus accepts completed | 6 |
| PASS | orderModel.updateStatus accepts cancelled | 6 |
| PASS | orderModel.updateStatus returns null for an unknown order | 5 |
| PASS | orderModel.updateStatus returns null for a malformed id | 6 |
| PASS | orderModel.updateStatus the database itself rejects an invalid status | 6 |
| PASS | orderModel.updateStatus an injection attempt in the status changes nothing and the table survives | 7 |
| PASS | orderModel.updateStatus only the targeted order changes | 5 |

## tests/api.test.js

| Result | Test | ms |
|---|---|---|
| PASS | GET / responds 200 with a JSON message | 32 |
| PASS | GET /api/menu responds 200 with JSON | 6 |
| PASS | GET /api/menu returns the menu items with the right shape | 5 |
| PASS | GET /api/menu reads the menu from the model exactly once | 5 |
| PASS | unknown routes GET /nothing responds 404 with a JSON error | 5 |
| PASS | POST /api/orders a valid order responds 201 with the created order | 15 |
| PASS | POST /api/orders hands the validated body to the model once | 5 |
| PASS | POST /api/orders missing customerName responds 400 and never reaches the model | 5 |
| PASS | POST /api/orders one-letter customerName responds 400 and never reaches the model | 5 |
| PASS | POST /api/orders missing phone responds 400 and never reaches the model | 4 |
| PASS | POST /api/orders short phone responds 400 and never reaches the model | 3 |
| PASS | POST /api/orders letters in phone responds 400 and never reaches the model | 3 |
| PASS | POST /api/orders missing branchId responds 400 and never reaches the model | 2 |
| PASS | POST /api/orders unknown branchId responds 400 and never reaches the model | 2 |
| PASS | POST /api/orders empty items responds 400 and never reaches the model | 3 |
| PASS | POST /api/orders items not an array responds 400 and never reaches the model | 4 |
| PASS | POST /api/orders unknown product responds 400 and never reaches the model | 4 |
| PASS | POST /api/orders quantity 0 responds 400 and never reaches the model | 8 |
| PASS | POST /api/orders quantity 21 responds 400 and never reaches the model | 4 |
| PASS | POST /api/orders fractional quantity responds 400 and never reaches the model | 5 |
| PASS | POST /api/orders SQL injection in branchId responds 400 and never reaches the model | 2 |
| PASS | POST /api/orders an empty object reports every missing field at once | 5 |
| PASS | POST /api/orders a request with no body responds 400 | 4 |
| PASS | POST /api/orders a JSON array instead of an object responds 400 | 6 |
| PASS | POST /api/orders malformed JSON responds 400 | 13 |
| PASS | POST /api/orders a model crash responds 500 without leaking details | 6 |
| PASS | PUT /api/orders/:id a valid status update responds 200 with the order | 4 |
| PASS | PUT /api/orders/:id accepts the status placed | 2 |
| PASS | PUT /api/orders/:id accepts the status preparing | 4 |
| PASS | PUT /api/orders/:id accepts the status ready | 4 |
| PASS | PUT /api/orders/:id accepts the status completed | 4 |
| PASS | PUT /api/orders/:id accepts the status cancelled | 4 |
| PASS | PUT /api/orders/:id an unknown status responds 400 and never reaches the model | 5 |
| PASS | PUT /api/orders/:id a missing status responds 400 and never reaches the model | 3 |
| PASS | PUT /api/orders/:id a numeric status responds 400 and never reaches the model | 4 |
| PASS | PUT /api/orders/:id an injection attempt responds 400 and never reaches the model | 4 |
| PASS | PUT /api/orders/:id a request with no body responds 400 | 4 |
| PASS | PUT /api/orders/:id an unknown order responds 404 | 4 |
| PASS | CORS an allowed origin gets the Access-Control-Allow-Origin header | 6 |
| PASS | CORS the local dev origin is allowed too | 4 |
| PASS | CORS an unknown origin gets 403 and no data | 4 |
| PASS | CORS a blocked origin cannot create an order either | 4 |
| PASS | CORS a request without an Origin header (not a browser) still works | 3 |
| PASS | CORS a preflight from an allowed origin responds 204 with the allowed methods | 4 |
| PASS | CORS a preflight from an unknown origin responds 403 | 3 |

