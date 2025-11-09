import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDatabase } from "./config/database";
import { initRedis } from "./config/redis";
import logger from "./config/logger";
import importRoutes from "./routes/importRoutes";
import statsRoutes from "./routes/statsRoutes";
import { initializeCronJobs } from "./cron/jobFetcher";
import "./workers/jobWorker";
import { initializeJobWorker } from "./workers/jobWorker";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5602;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/imports", importRoutes);
app.use("/api/stats", statsRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// Initialize and start server
const startServer = async () => {
  try {
    await connectDatabase();
    await initRedis();

    app.listen(PORT, () => {
      logger.info(`✓ Server running on port ${PORT}`);
    });

    // Initialize cron jobs for fetching
    initializeCronJobs();
    initializeJobWorker();
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
