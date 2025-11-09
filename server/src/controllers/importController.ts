import type { Request, Response } from "express";
import { getJobQueue } from "../queues/jobQueue";
import logger from "../config/logger";

export const importJobsController = async (req: Request, res: Response) => {
  try {
    const { sourceUrl } = req.body;

    if (!sourceUrl) {
      return res.status(400).json({ error: "sourceUrl is required" });
    }

    const queue = await getJobQueue();
    logger.info(`Adding job to queue for URL: ${sourceUrl}`);
    const job = await queue.add(
      "fetch-and-import",
      { sourceUrl },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
        removeOnComplete: false,
      }
    );

    logger.info(`Job queued: ${job.id} for URL: ${sourceUrl}`);
    res.json({ jobId: job.id, message: "Import job queued successfully" });
  } catch (error) {
    logger.error("Import controller error:", error);
    res.status(500).json({ error: error instanceof Error ? error.message : "Import failed" });
  }
};
