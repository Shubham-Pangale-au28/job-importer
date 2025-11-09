import cron from "node-cron";
import logger from "../config/logger";
import { fetchJobsFromAPI } from "../services/jobFetcherService";
import { importJobsToDatabase } from "../services/importService";

const JOB_SOURCES = [
  { url: "https://jobicy.com/?feed=job_feed", source: "jobicy-all" },
  { url: "https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time", source: "jobicy-smm" },
  { url: "https://jobicy.com/?feed=job_feed&job_categories=data-science", source: "jobicy-data-science" },
  { url: "https://www.higheredjobs.com/rss/articleFeed.cfm", source: "higheredjobs" },
];

export const initializeCronJobs = () => {
  // Run every hour
  cron.schedule("* * 1 * * *", async () => {
    logger.info("Starting scheduled job fetch");

    for (const source of JOB_SOURCES) {
      try {
        const jobs = await fetchJobsFromAPI(source.url, source.source);
        await importJobsToDatabase(jobs, source.url, source.source);
      } catch (error) {
        logger.error(`Failed to fetch from ${source.source}:`, error);
      }
    }
  });

  logger.info("✓ Cron jobs initialized (5-minute schedule)");
};
