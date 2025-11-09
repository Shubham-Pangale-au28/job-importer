"use client";

import { useState } from "react";
import axios from "axios";

interface ImportTriggerProps {
  onSuccess: () => void;
}

const JOB_SOURCES = [
  { url: "https://jobicy.com/?feed=job_feed", label: "Jobicy - All Jobs" },
  { url: "https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time", label: "Jobicy - SMM Full-time" },
  { url: "https://jobicy.com/?feed=job_feed&job_categories=data-science", label: "Jobicy - Data Science" },
  { url: "https://www.higheredjobs.com/rss/articleFeed.cfm", label: "Higher Ed Jobs" },
];

export default function ImportTrigger({ onSuccess }: ImportTriggerProps) {
  const [selectedSource, setSelectedSource] = useState(JOB_SOURCES[0].url);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleTriggerImport = async () => {
    try {
      setIsLoading(true);
      setMessage(null);

      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/imports/trigger`, {
        sourceUrl: selectedSource,
      });

      setMessage({
        type: "success",
        text: `Import job queued successfully! Job ID: ${response.data.jobId}`,
      });

      onSuccess();

      setTimeout(() => setMessage(null), 5000);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to trigger import",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-6 card-shadow">
      <h2 className="text-xl font-bold text-slate-900 mt-0 mb-4">Trigger Import</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Select Job Source</label>
          <select value={selectedSource} onChange={(e) => setSelectedSource(e.target.value)} disabled={isLoading} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50">
            {JOB_SOURCES.map((source) => (
              <option key={source.url} value={source.url}>
                {source.label}
              </option>
            ))}
          </select>
        </div>

        <button onClick={handleTriggerImport} disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200">
          {isLoading ? "Processing..." : "Trigger Import"}
        </button>

        {message && <div className={`p-4 rounded-lg ${message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>{message.text}</div>}
      </div>
    </div>
  );
}
