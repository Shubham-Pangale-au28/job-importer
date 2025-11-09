"use client"
import { format } from "date-fns"

interface FailedJob {
  externalId: string
  reason: string
  source: string
}

interface ImportLog {
  _id: string
  sourceUrl: string
  totalFetched: number
  totalImported: number
  newJobs: number
  updatedJobs: number
  failedJobs: FailedJob[]
  duration: number
  status: "success" | "partial" | "failed"
  createdAt: string
}

interface ImportHistoryRowProps {
  log: ImportLog
  isExpanded: boolean
  onToggle: () => void
}

export default function ImportHistoryRow({ log, isExpanded, onToggle }: ImportHistoryRowProps) {
  const statusColors = {
    success: "badge-success",
    partial: "badge-warning",
    failed: "badge-error",
  }

  const extractSourceName = (url: string) => {
    if (url.includes("jobicy")) {
      if (url.includes("smm")) return "Jobicy - SMM"
      if (url.includes("data-science")) return "Jobicy - Data Science"
      return "Jobicy - All"
    }
    if (url.includes("higheredjobs")) return "Higher Ed Jobs"
    return "Unknown"
  }

  return (
    <>
      <tr className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
        <td className="px-6 py-4">
          <button onClick={onToggle} className="text-blue-600 hover:text-blue-700 font-bold">
            {isExpanded ? "−" : "+"}
          </button>
        </td>
        <td className="px-6 py-4 text-slate-700">{extractSourceName(log.sourceUrl)}</td>
        <td className="px-6 py-4 font-semibold text-slate-900">{log.totalImported}</td>
        <td className="px-6 py-4">
          <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">
            {log.newJobs}
          </span>
        </td>
        <td className="px-6 py-4">
          <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
            {log.updatedJobs}
          </span>
        </td>
        <td className="px-6 py-4">
          <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-semibold">
            {log.failedJobs.length}
          </span>
        </td>
        <td className="px-6 py-4 text-slate-700">{(log.duration / 1000).toFixed(2)}s</td>
        <td className="px-6 py-4">
          <span className={statusColors[log.status]}>{log.status.charAt(0).toUpperCase() + log.status.slice(1)}</span>
        </td>
        <td className="px-6 py-4 text-slate-600">{format(new Date(log.createdAt), "MMM dd, yyyy HH:mm")}</td>
      </tr>

      {isExpanded && log.failedJobs.length > 0 && (
        <tr className="bg-red-50">
          <td colSpan={9} className="px-6 py-4">
            <div>
              <h4 className="font-semibold text-red-900 mb-2">Failed Jobs:</h4>
              <div className="space-y-1 text-sm text-red-700 max-h-48 overflow-y-auto">
                {log.failedJobs.map((failed, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="font-mono text-xs text-red-600">ID:</span>
                    <span>{failed.externalId}</span>
                    <span className="text-red-600">•</span>
                    <span>{failed.reason}</span>
                  </div>
                ))}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
