"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { JobApplication, ApplicationStatus } from "@/types/application";

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  Applied: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Screening: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Interviewing: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  Offered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  Withdrawn: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

export default function Dashboard() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "">("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getApplications(statusFilter || undefined)
      .then((data) => {
        if (!cancelled) setApplications(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const stats = applications.reduce(
    (acc, a) => {
      acc[a.status] = (acc[a.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-400">
        <p className="font-medium">Error loading applications</p>
        <p className="text-sm">{error}</p>
        <p className="mt-2 text-sm">
          Make sure the backend is running on port 5000 and PostgreSQL is available.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Job Applications
        </h1>
        <div className="flex items-center gap-2">
          <label htmlFor="filter" className="text-sm text-zinc-600 dark:text-zinc-400">
            Filter:
          </label>
          <select
            id="filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | "")}
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            <option value="">All</option>
            {(["Applied", "Screening", "Interviewing", "Offered", "Rejected", "Withdrawn"] as const).map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {Object.keys(stats).length > 0 && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Progress overview
          </h2>
          <div className="flex flex-wrap gap-3">
            {(Object.entries(stats) as [ApplicationStatus, number][]).map(([status, count]) => (
              <span
                key={status}
                className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLORS[status]}`}
              >
                {status}: {count}
              </span>
            ))}
          </div>
          <div className="mt-3 space-y-2">
            {(["Applied", "Screening", "Interviewing", "Offered"] as const).map((s) => {
              const count = stats[s] ?? 0;
              const total = applications.length;
              const pct = total > 0 ? (count / total) * 100 : 0;
              const barColors: Record<string, string> = {
                Applied: "#3b82f6",
                Screening: "#d97706",
                Interviewing: "#9333ea",
                Offered: "#16a34a",
              };
              return (
                <div key={s} className="flex items-center gap-2">
                  <span className="w-24 text-xs text-zinc-600 dark:text-zinc-400">{s}</span>
                  <div className="flex-1 rounded-full bg-zinc-200 dark:bg-zinc-700">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.max(pct, 2)}%`,
                        backgroundColor: barColors[s] ?? "#71717a",
                      }}
                    />
                  </div>
                  <span className="w-8 text-right text-xs font-medium">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {applications.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
          <p className="text-zinc-600 dark:text-zinc-400">
            No applications yet.{" "}
            <Link
              href="/applications/new"
              className="font-medium text-zinc-900 underline dark:text-zinc-100"
            >
              Add your first application
            </Link>
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {applications.map((app) => (
            <li key={app.id}>
              <Link
                href={`/applications/${app.id}`}
                className="block rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {app.companyName} – {app.position}
                    </h2>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                      Applied {new Date(app.appliedDate).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLORS[app.status]}`}
                  >
                    {app.status}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
