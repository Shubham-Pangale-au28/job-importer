"use client";

import { useState } from "react";
import ImportHistoryRow from "./ImportHistoryRow";

interface FailedJob {
  externalId: string;
  reason: string;
  source: string;
}

interface ImportLog {
  _id: string;
  sourceUrl: string;
  totalFetched: number;
  totalImported: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: FailedJob[];
  duration: number;
  status: "success" | "partial" | "failed";
  createdAt: string;
}

interface ImportHistoryTableProps {
  data: ImportLog[];
}

export default function ImportHistoryTable({ data }: ImportHistoryTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto max-h-[40vh] shadow-lg">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="px-6 py-3 text-left font-semibold text-slate-700"></th>
            <th className="px-6 py-3 text-left font-semibold text-slate-700">Source</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-700">Total</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-700">New</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-700">Updated</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-700">Failed</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-700">Duration</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-700">Status</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-700">Time</th>
          </tr>
        </thead>
        <tbody>
          {data.map((log) => (
            <ImportHistoryRow key={log._id} log={log} isExpanded={expandedId === log._id} onToggle={() => setExpandedId(expandedId === log._id ? null : log._id)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
