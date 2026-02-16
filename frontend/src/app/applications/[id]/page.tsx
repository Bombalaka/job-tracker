"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

const STATUSES: ApplicationStatus[] = [
  "Applied",
  "Screening",
  "Interviewing",
  "Offered",
  "Rejected",
  "Withdrawn",
];

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [application, setApplication] = useState<JobApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    companyName: "",
    position: "",
    status: "Applied" as ApplicationStatus,
    appliedDate: "",
    resumeContent: "",
    coverLetterContent: "",
    notes: "",
    feedback: "",
  });

  useEffect(() => {
    let cancelled = false;
    api
      .getApplication(id)
      .then((data) => {
        if (!cancelled) {
          setApplication(data);
          setForm({
            companyName: data.companyName,
            position: data.position,
            status: data.status,
            appliedDate: data.appliedDate.slice(0, 10),
            resumeContent: data.resumeContent ?? "",
            coverLetterContent: data.coverLetterContent ?? "",
            notes: data.notes ?? "",
            feedback: data.feedback ?? "",
          });
        }
      })
      .catch(() => {
        if (!cancelled) setError("Failed to load");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleUpdateStatus = async (newStatus: ApplicationStatus) => {
    if (!application) return;
    setSaving(true);
    try {
      const updated = await api.updateStatus(id, newStatus);
      setApplication(updated);
      setForm((f) => ({ ...f, status: newStatus }));
    } catch {
      setError("Failed to update status");
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!application) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateApplication(id, {
        companyName: form.companyName,
        position: form.position,
        status: form.status,
        appliedDate: form.appliedDate,
        resumeContent: form.resumeContent || null,
        coverLetterContent: form.coverLetterContent || null,
        notes: form.notes || null,
        feedback: form.feedback || null,
      });
      setApplication(updated);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this application?")) return;
    setSaving(true);
    try {
      await api.deleteApplication(id);
      router.push("/");
    } catch {
      setError("Failed to delete");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600" />
      </div>
    );
  }

  if (error && !application) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-400">
        <p>{error}</p>
        <Link href="/" className="mt-2 inline-block text-sm underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!application) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← Back to Dashboard
        </Link>
        <div className="flex gap-2">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium dark:border-zinc-700"
            >
              Edit
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditing(false)}
                className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </>
          )}
          <button
            onClick={handleDelete}
            disabled={saving}
            className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 dark:border-red-800 dark:text-red-400"
          >
            Delete
          </button>
        </div>
      </div>

      {error && editing && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Quick status update */}
      <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Quick status update
        </h2>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => handleUpdateStatus(s)}
              disabled={saving || application.status === s}
              className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                application.status === s
                  ? STATUS_COLORS[s] + " ring-2 ring-zinc-400"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
              } disabled:opacity-50`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Company</label>
            <input
              required
              value={form.companyName}
              onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Position</label>
            <input
              required
              value={form.position}
              onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ApplicationStatus }))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Applied Date</label>
            <input
              type="date"
              required
              value={form.appliedDate}
              onChange={(e) => setForm((f) => ({ ...f, appliedDate: e.target.value }))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Resume content</label>
            <textarea
              rows={4}
              value={form.resumeContent}
              onChange={(e) => setForm((f) => ({ ...f, resumeContent: e.target.value }))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Cover letter</label>
            <textarea
              rows={4}
              value={form.coverLetterContent}
              onChange={(e) => setForm((f) => ({ ...f, coverLetterContent: e.target.value }))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Feedback</label>
            <textarea
              rows={3}
              value={form.feedback}
              onChange={(e) => setForm((f) => ({ ...f, feedback: e.target.value }))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {application.companyName} – {application.position}
            </h1>
            <span
              className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLORS[application.status]}`}
            >
              {application.status}
            </span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Applied {new Date(application.appliedDate).toLocaleDateString()}
          </p>
          {application.notes && (
            <div>
              <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Notes</h3>
              <p className="mt-1 whitespace-pre-wrap text-zinc-900 dark:text-zinc-100">
                {application.notes}
              </p>
            </div>
          )}
          {application.feedback && (
            <div>
              <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Feedback</h3>
              <p className="mt-1 whitespace-pre-wrap text-zinc-900 dark:text-zinc-100">
                {application.feedback}
              </p>
            </div>
          )}
          {application.resumeContent && (
            <div>
              <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Resume</h3>
              <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap rounded border border-zinc-200 p-3 text-sm dark:border-zinc-700">
                {application.resumeContent}
              </p>
            </div>
          )}
          {application.coverLetterContent && (
            <div>
              <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Cover letter</h3>
              <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap rounded border border-zinc-200 p-3 text-sm dark:border-zinc-700">
                {application.coverLetterContent}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
