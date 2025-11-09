import { Job } from "../models/Job";
import { ImportLog } from "../models/ImportLog";
import logger from "../config/logger";
import type { FetchedJob, ImportResult } from "../types";

const normalizeExternalId = (id: any) => {
  if (!id) return "";
  if (typeof id === "string") return id;
  if (typeof id === "object" && id._) return id._;
  return String(id);
};

export const importJobsToDatabase = async (jobs: FetchedJob[], sourceUrl: string, source: string): Promise<ImportResult> => {
  const startTime = Date.now();
  const failedJobs: Array<{ externalId: string; reason: string; source: string }> = [];
  let newJobCount = 0;
  let updatedJobCount = 0;

  const importLog = new ImportLog({
    sourceUrl,
    totalFetched: jobs.length,
    totalImported: 0,
    newJobs: 0,
    updatedJobs: 0,
    failedJobs: [],
    duration: 0,
    status: "pending",
  });

  try {
    for (const job of jobs) {
      const externalId = normalizeExternalId(job.externalId);
      try {
        const existingJob = await Job.findOne({
          externalId,
          source,
        });

        if (existingJob) {
          // Update existing job
          Object.assign(existingJob, {
            title: job.title,
            description: job.description,
            company: job.company,
            location: job.location,
            jobType: job.jobType,
            category: job.category,
            salary: job.salary,
            publishedDate: job.publishedDate,
            deadlineDate: job.deadlineDate,
            importLogId: importLog._id,
          });
          await existingJob.save();
          updatedJobCount++;
        } else {
          // Create new job
          const newJob = new Job({
            ...job,
            externalId,
            source,
            importLogId: importLog._id,
          });
          await newJob.save();
          newJobCount++;
        }
      } catch (error) {
        failedJobs.push({
          externalId: externalId,
          reason: error instanceof Error ? error.message : "Unknown error",
          source,
        });
      }
    }

    const duration = Date.now() - startTime;
    const totalImported = newJobCount + updatedJobCount;
    const status = failedJobs.length === 0 ? "success" : totalImported > 0 ? "partial" : "failed";

    // Update import log
    importLog.totalImported = totalImported;
    importLog.newJobs = newJobCount;
    importLog.updatedJobs = updatedJobCount;
    importLog.failedJobs = failedJobs;
    importLog.duration = duration;
    importLog.status = status;

    await importLog.save();

    logger.info(`Import completed: ${totalImported} jobs imported, ${failedJobs.length} failed`);

    return {
      sourceUrl,
      totalFetched: jobs.length,
      totalImported,
      newJobs: newJobCount,
      updatedJobs: updatedJobCount,
      failedJobs,
      duration,
      status,
    };
  } catch (error) {
    logger.error("Import service error:", error);
    importLog.status = "failed";
    await importLog.save();
    throw error;
  }
};
