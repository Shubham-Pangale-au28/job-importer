import axios from "axios"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

export const fetchImportHistory = () => apiClient.get("/imports/history")

export const fetchStats = () => apiClient.get("/stats/summary")

export const triggerImport = (sourceUrl: string) => apiClient.post("/imports/trigger", { sourceUrl })
