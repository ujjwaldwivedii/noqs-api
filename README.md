# NoQs API

A REST API for NoQs, a scan-and-order food service. It serves the menu, accepts
orders and updates them. It is built with Node.js and Express, using the MVC pattern.

**Repository:** https://github.com/ujjwaldwivedii/noqs-api

## Endpoints

| Method | Path | Description | Success |
|---|---|---|---|
| GET | `/api/menu` | Returns the full menu | 200 |
| POST | `/api/orders` | Creates an order | 201 |
| PUT | `/api/orders/:id` | Updates an order's status | 200 |

Errors: `400` for invalid data, `404` for an unknown order or route, `500` for server errors.

### POST /api/orders

Request body:

```json
{
  "customerName": "Asha",
  "phone": "9876543210",
  "branchId": "LKO-01",
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

The server looks up each price in its own menu and calculates the total, so clients
cannot send their own prices.

### PUT /api/orders/:id

Request body:

```json
{ "status": "preparing" }
```

Allowed statuses: `placed`, `preparing`, `ready`, `completed`, `cancelled`.

## Validation

`middleware/validateOrder.js` checks every request body before it reaches a controller.
A request is rejected with **400 Bad Request** if:

- `customerName` is missing or shorter than 2 characters
- `phone` is not exactly 10 digits
- `branchId` is missing
- `items` is missing or empty
- an item has an unknown `productId`, or a `quantity` that is not a whole number from 1 to 20
- the status in a PUT request is not one of the allowed values
- the JSON itself is malformed

All problems are reported together:

```json
{
  "error": "Bad Request",
  "details": [
    "customerName is required (at least 2 characters)",
    "branchId is required"
  ]
}
```

## Project structure (MVC)

```
noqs-api
├── controllers   # take the request, call the model, send the response
│   ├── menuController.js
│   └── orderController.js
├── data
│   └── menu.json
├── middleware    # validation and error handling
│   ├── errorHandler.js
│   └── validateOrder.js
├── models        # hold and change the data
│   ├── menuModel.js
│   └── orderModel.js
├── routes        # map URLs to controllers
│   ├── menuRoutes.js
│   └── orderRoutes.js
├── app.js        # builds the Express app
└── server.js     # starts the server
```

Request flow: route, then validation middleware, then controller, then model.
Routes never touch data directly, and controllers never define URLs.

## Run locally

```
npm install
npm start
```

The server runs at http://localhost:3000. With the server running, `node test-validation.js`
sends valid and invalid requests and prints the status codes.

## Notes

Orders are stored in memory, so they reset when the server restarts. A database
would be the next step.
