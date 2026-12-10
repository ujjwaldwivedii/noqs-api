function notFound(req, res) {
  res.status(404).json({ error: "Route not found" });
}

function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Bad Request", details: ["Malformed JSON"] });
  }
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
}

module.exports = { notFound, errorHandler };