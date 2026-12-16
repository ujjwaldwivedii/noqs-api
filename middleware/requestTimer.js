const { performance } = require("perf_hooks");
const metrics = require("../utils/metrics");
function requestTimer(req, res, next) {
  const start = performance.now();

  res.on("finish", () => {
    const ms = performance.now() - start;
    const cleanPath = req.originalUrl.split("?")[0].replace(/\/NQ\d+/g, "/:id");
    metrics.record(`http ${req.method} ${cleanPath}`, ms);

    if (process.env.NODE_ENV !== "test") {
      console.log(`[timing] ${req.method} ${req.originalUrl} -> ${res.statusCode} in ${ms.toFixed(2)} ms`);
    }
  });

  next();
}

module.exports = { requestTimer };