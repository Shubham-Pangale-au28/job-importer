import express from "express"
import { importJobsController } from "../controllers/importController"

const router = express.Router()

router.post("/trigger", importJobsController)
router.get("/history", async (req, res) => {
  try {
    const { ImportLog } = await import("../models/ImportLog")
    const logs = await ImportLog.find().sort({ createdAt: -1 }).limit(50).lean()
    res.json(logs)
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Failed to fetch history" })
  }
})

export default router
