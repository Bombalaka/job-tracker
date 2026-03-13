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
  const [extracting, setExtracting] = useState<string | null>(null);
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
            Resume (optional, for AI review)
          </label>
          <input
            type="file"
            accept=".pdf,.docx,.docm"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setExtracting("resume");
              setError(null);
              try {
                const { text } = await api.extractFileText(f);
                setForm((prev) => ({ ...prev, resumeContent: text }));
              } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to extract text");
              } finally {
                setExtracting(null);
              }
            }}
            className="mb-2 block w-full text-sm text-zinc-600 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-zinc-700 hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-300 dark:hover:file:bg-zinc-700"
          />
          <textarea
            id="resumeContent"
            rows={4}
            value={form.resumeContent}
            onChange={(e) => setForm((f) => ({ ...f, resumeContent: e.target.value }))}
            placeholder="Upload PDF/DOCX or paste resume text here"
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
          {extracting === "resume" && (
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Extracting text…</p>
          )}
        </div>

        <div>
          <label htmlFor="coverLetterContent" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Cover letter (optional, for AI review)
          </label>
          <input
            type="file"
            accept=".pdf,.docx,.docm"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setExtracting("coverLetter");
              setError(null);
              try {
                const { text } = await api.extractFileText(f);
                setForm((prev) => ({ ...prev, coverLetterContent: text }));
              } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to extract text");
              } finally {
                setExtracting(null);
              }
            }}
            className="mb-2 block w-full text-sm text-zinc-600 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-zinc-700 hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-300 dark:hover:file:bg-zinc-700"
          />
          <textarea
            id="coverLetterContent"
            rows={4}
            value={form.coverLetterContent}
            onChange={(e) => setForm((f) => ({ ...f, coverLetterContent: e.target.value }))}
            placeholder="Upload PDF/DOCX or paste cover letter here"
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
          {extracting === "coverLetter" && (
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Extracting text…</p>
          )}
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
