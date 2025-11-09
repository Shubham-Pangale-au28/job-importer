import type React from "react";
import type { Metadata } from "next";
import "./index.css";

export const metadata: Metadata = {
  title: "Job Importer - Admin Dashboard",
  description: "Scalable job import system with queue processing",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}
