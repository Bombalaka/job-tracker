"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { ApplicationStatus } from "@/types/application";

const STATUSES: ApplicationStatus[] = [
  "Applied",
  "Screening",
  "Interviewing",
  "Offered",
  "Rejected",
  "Withdrawn",
];

export default function NewApplicationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    companyName: "",
    position: "",
    status: "Applied" as ApplicationStatus,
    appliedDate: new Date().toISOString().slice(0, 10),
    resumeContent: "",
    coverLetterContent: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const created = await api.createApplication({
        companyName: form.companyName,
        position: form.position,
        status: form.status,
        appliedDate: form.appliedDate,
        resumeContent: form.resumeContent || null,
        coverLetterContent: form.coverLetterContent || null,
        notes: form.notes || null,
      });
      router.push(`/applications/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
        Add Application
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="companyName" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Company
          </label>
          <input
            id="companyName"
            required
            value={form.companyName}
            onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>

        <div>
          <label htmlFor="position" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Position
          </label>
          <input
            id="position"
            required
            value={form.position}
            onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>

        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Status
          </label>
          <select
            id="status"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ApplicationStatus }))}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="appliedDate" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Applied Date
          </label>
          <input
            id="appliedDate"
            type="date"
            required
            value={form.appliedDate}
            onChange={(e) => setForm((f) => ({ ...f, appliedDate: e.target.value }))}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>

        <div>
          <label htmlFor="notes" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Notes (optional)
          </label>
          <textarea
            id="notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>

        <div>
          <label htmlFor="resumeContent" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Resume content (optional, for AI review)
          </label>
          <textarea
            id="resumeContent"
            rows={4}
            value={form.resumeContent}
            onChange={(e) => setForm((f) => ({ ...f, resumeContent: e.target.value }))}
            placeholder="Paste resume text here for AI review"
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>

        <div>
          <label htmlFor="coverLetterContent" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Cover letter (optional, for AI review)
          </label>
          <textarea
            id="coverLetterContent"
            rows={4}
            value={form.coverLetterContent}
            onChange={(e) => setForm((f) => ({ ...f, coverLetterContent: e.target.value }))}
            placeholder="Paste cover letter here for AI review"
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-md border border-zinc-300 px-4 py-2 font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
