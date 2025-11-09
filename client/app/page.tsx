"use client";

import { useState } from "react";
import Header from "@/components/Header";
import ImportHistory from "@/components/ImportHistory";
import QuickStats from "@/components/QuickStats";
import ImportTrigger from "@/components/ImportTrigger";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-3">
          <QuickStats key={refreshKey} />

          <ImportTrigger onSuccess={handleRefresh} />

          <ImportHistory key={refreshKey} onRefresh={handleRefresh} />
        </div>
      </main>
    </div>
  );
}
