"use client";

import useSWR from "swr";
import StatsCard from "./StatsCard";
import LoadingSpinner from "./LoadingSpinner";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function QuickStats() {
  const { data, isLoading, error } = useSWR(`${process.env.NEXT_PUBLIC_API_URL}/api/stats/summary`, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">Failed to load stats</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard title="Total Jobs" value={data?.totalJobs || 0} icon="📊" trend="+12.5%" />
      <StatsCard title="Total Imports" value={data?.totalImports || 0} icon="📥" trend="+8.2%" />
      <StatsCard title="Import Sources" value="8" icon="🔗" />
      <StatsCard title="Status" value="Active" icon="✅" highlight />
    </div>
  );
}
