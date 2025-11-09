import express from "express"
import { getStatsController } from "../controllers/statsController"

const router = express.Router()

router.get("/summary", getStatsController)

export default router
