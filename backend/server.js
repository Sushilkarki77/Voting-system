import express from "express";
import cors from "cors";
import { initDB } from "./utils/initDB.js";


import { authRoutes } from "./routes/authRoutes.js";

import { featureRoutes } from "./routes/featureRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/features", featureRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    message: "Feature Voting API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// 404
app.use("*", (req, res) => res.status(404).json({ error: "Route not found" }));

// Start server
(async () => {
  await initDB();
  app.listen(PORT, () =>
    console.log(`🚀 Server running on http://localhost:${PORT}`)
  );
})();
