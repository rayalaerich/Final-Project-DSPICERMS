// index.js: the Express app. Runs normally on a laptop; on Vercel the app is exported.
import "dotenv/config";
import express from "express";
import cors from "cors";
import transactionsRouter from "./routes/transactions.js";
import lookupsRouter from "./routes/lookups.js";

const app = express();
app.disable("x-powered-by"); // do not advertise the framework

app.use(express.json({ limit: "10kb" }));
const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");
app.use(cors({ origin: clientUrl }));

app.use("/api/transactions", transactionsRouter);
app.use("/api", lookupsRouter);

// Anything under /api that did not match a route above
app.use("/api", (req, res) => res.status(404).json({ error: "Route not found" }));

// Last stop for errors: short message to the user, details in the server log (SR5)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

// Run a normal server on your laptop; on Vercel, export the app instead
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
}

export default app;