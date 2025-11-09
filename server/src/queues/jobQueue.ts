import { Queue } from "bullmq";
import { redisClient } from "../config/redis";

let jobQueue: Queue | null = null;

export const getJobQueue = async (): Promise<Queue> => {
  if (!jobQueue) {
    jobQueue = new Queue("job-import", {
      connection: redisClient as any,
    });
  }
  return jobQueue;
};

export const closeJobQueue = async () => {
  if (jobQueue) {
    await jobQueue.close();
    jobQueue = null;
  }
};
