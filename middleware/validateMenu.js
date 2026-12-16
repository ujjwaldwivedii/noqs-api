function validateMenuUpdate(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Bad Request", details: ["Request body must be a JSON object"] });
  }

  const { price } = body;
  const errors = [];

  if (!Number.isInteger(price) || price < 0 || price > 100000) {
    errors.push("price is required and must be a whole number of rupees from 0 to 100000");
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: "Bad Request", details: errors });
  }
  next();
}

module.exports = { validateMenuUpdate };