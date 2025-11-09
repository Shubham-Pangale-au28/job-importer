import { Worker } from "bullmq";
import logger from "../config/logger";
import { fetchJobsFromAPI } from "../services/jobFetcherService";
import { importJobsToDatabase } from "../services/importService";
import { redisClient } from "../config/redis";

export const initializeJobWorker = () => {
  const worker = new Worker(
    "job-import",
    async (job) => {
      try {
        logger.info(`Processing job ${job.id}: ${job.data.sourceUrl}`);

        const { sourceUrl } = job.data;
        const source = extractSourceFromUrl(sourceUrl);

        const jobs = await fetchJobsFromAPI(sourceUrl, source);

        const result = await importJobsToDatabase(jobs, sourceUrl, source);

        logger.info(`Job ${job.id} completed successfully`);
        return result;
      } catch (error) {
        logger.error(`Job ${job.id} failed:`, error);
        throw error;
      }
    },
    {
      connection: redisClient as any,
      concurrency: 2,
    }
  );

  worker.on("completed", (job) => {
    logger.info(`✓ Worker job completed: ${job.id}`);
  });

  worker.on("failed", (job, err) => {
    logger.error(`✗ Worker job failed: ${job?.id} - ${err.message}`);
  });
};

function extractSourceFromUrl(url: string): string {
  if (url.includes("jobicy")) return "jobicy";
  if (url.includes("higheredjobs")) return "higheredjobs";
  return "unknown";
}
