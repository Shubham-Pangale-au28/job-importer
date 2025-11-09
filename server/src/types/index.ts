export interface FetchedJob {
  title: string
  description: string
  company: string
  location: string
  jobType?: string
  category?: string
  salary?: string
  jobUrl: string
  externalId: string
  publishedDate: Date
  deadlineDate?: Date
}

export interface JobImportPayload {
  jobs: FetchedJob[]
  sourceUrl: string
  source: string
}

export interface ImportResult {
  sourceUrl: string
  totalFetched: number
  totalImported: number
  newJobs: number
  updatedJobs: number
  failedJobs: Array<{
    externalId: string
    reason: string
    source: string
  }>
  duration: number
  status: "success" | "partial" | "failed"
}
