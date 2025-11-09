import type { Request, Response } from "express"
import { Job } from "../models/Job"
import { ImportLog } from "../models/ImportLog"

export const getStatsController = async (req: Request, res: Response) => {
  try {
    const totalJobs = await Job.countDocuments()
    const recentImports = await ImportLog.find().sort({ createdAt: -1 }).limit(10).lean()

    const stats = {
      totalJobs,
      totalImports: recentImports.length,
      recentImports,
    }

    res.json(stats)
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Stats fetch failed" })
  }
}
