const express = require("express");
const { corsMiddleware } = require("./config/cors");
const { requestTimer } = require("./middleware/requestTimer");
const metrics = require("./utils/metrics");
const cache = require("./cache");
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(requestTimer); 
app.use(corsMiddleware);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "NoQs API is running" });
});


app.get("/api/metrics", (req, res) => {
  res.json({ timings: metrics.snapshot(), cache: cache.stats() });
});

app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;