"use client";

import useSWR from "swr";
import ImportHistoryTable from "./ImportHistoryTable";
import LoadingSpinner from "./LoadingSpinner";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface ImportLog {
  _id: string;
  sourceUrl: string;
  totalFetched: number;
  totalImported: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: Array<{ externalId: string; reason: string }>;
  duration: number;
  status: "success" | "partial" | "failed";
  createdAt: string;
}

interface ImportHistoryProps {
  onRefresh: () => void;
}

export default function ImportHistory({ onRefresh }: ImportHistoryProps) {
  const { data, isLoading, error, mutate } = useSWR<ImportLog[]>(`${process.env.NEXT_PUBLIC_API_URL}/api/imports/history`, fetcher, {
    revalidateOnFocus: false,
    refreshInterval: 5000,
  });

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">Failed to load import history</div>;

  return (
    <div className="bg-white rounded-lg card-shadow max-h-[40vh] overflow">
      <div className="px-6 border-b border-slate-200 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Import History</h2>
        <button onClick={() => mutate()} className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
          ↻ Refresh
        </button>
      </div>

      {data && data.length > 0 ? <ImportHistoryTable data={data} /> : <div className="p-6 text-center text-slate-500">No import history yet. Trigger an import to get started.</div>}
    </div>
  );
}
