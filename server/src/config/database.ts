import mongoose from "mongoose"
import logger from "./logger"

export const connectDatabase = async () => {
  try {
    const mongoUrl = process.env.MONGODB_URL || "mongodb://localhost:27017/job-importer"
    await mongoose.connect(mongoUrl)
    logger.info("✓ MongoDB connected successfully")
  } catch (error) {
    logger.error("✗ MongoDB connection failed:", error)
    process.exit(1)
  }
}
