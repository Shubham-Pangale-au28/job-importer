import { createClient } from "redis";
import logger from "./logger";

export const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  socket: {
    reconnectStrategy: (retries) => Math.min(retries * 50, 500),
  },
});

redisClient.on("error", (err) => logger.error("Redis error:", err));
redisClient.on("connect", () => logger.info("✓ Redis connected"));

export const initRedis = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
};
