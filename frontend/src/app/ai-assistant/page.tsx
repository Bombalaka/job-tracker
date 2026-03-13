"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { api } from "@/lib/api";

type Tab = "resume" | "cover-letter" | "application";

export default function AiAssistantPage() {
  const [activeTab, setActiveTab] = useState<Tab>("resume");
  const [resumeContent, setResumeContent] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [coverLetterContent, setCoverLetterContent] = useState("");
  const [coverLetterFile, setCoverLetterFile] = useState<File | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [position, setPosition] = useState("");
  const [notes, setNotes] = useState("");
  const [appResumeContent, setAppResumeContent] = useState("");
  const [appCoverLetterContent, setAppCoverLetterContent] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usage, setUsage] = useState<{ used: number; limit: number; remaining: number } | null>(null);

  const refreshUsage = () => {
    api.getAiUsage().then(setUsage).catch(() => {});
  };

  useEffect(() => {
    refreshUsage();
  }, []);

  const handleReviewResume = async () => {
    if (resumeFile) {
      setLoading(true);
      setError(null);
      setFeedback("");
      try {
        const res = await api.reviewResumeFile(resumeFile);
        setFeedback(res.feedback);
        refreshUsage();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to get feedback");
      } finally {
        setLoading(false);
      }
    } else if (resumeContent.trim()) {
      setLoading(true);
      setError(null);
      setFeedback("");
      try {
        const res = await api.reviewResume(resumeContent);
        setFeedback(res.feedback);
        refreshUsage();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to get feedback");
      } finally {
        setLoading(false);
      }
    } else {
      setError("Upload a file (PDF or DOCX) or paste your resume content.");
    }
  };

  const handleReviewCoverLetter = async () => {
    if (coverLetterFile) {
      setLoading(true);
      setError(null);
      setFeedback("");
      try {
        const res = await api.reviewCoverLetterFile(coverLetterFile);
        setFeedback(res.feedback);
        refreshUsage();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to get feedback");
      } finally {
        setLoading(false);
      }
    } else if (coverLetterContent.trim()) {
      setLoading(true);
      setError(null);
      setFeedback("");
      try {
        const res = await api.reviewCoverLetter(coverLetterContent);
        setFeedback(res.feedback);
        refreshUsage();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to get feedback");
      } finally {
        setLoading(false);
      }
    } else {
      setError("Upload a file (PDF or DOCX) or paste your cover letter.");
    }
  };

  const handleApplicationFeedback = async () => {
    if (!companyName.trim() || !position.trim()) {
      setError("Company and position are required.");
      return;
    }
    setLoading(true);
    setError(null);
    setFeedback("");
    try {
      const res = await api.getApplicationFeedback({
        companyName,
        position,
        notes: notes || null,
        resumeContent: appResumeContent || null,
        coverLetterContent: appCoverLetterContent || null,
      });
      setFeedback(res.feedback);
      refreshUsage();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get feedback");
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "resume", label: "Resume Review" },
    { id: "cover-letter", label: "Cover Letter Review" },
    { id: "application", label: "Application Feedback" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
        AI Assistant
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Get honest, constructive feedback from Gemini AI. Paste your content below
        and receive direct, actionable suggestions.
      </p>

      {usage && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          AI requests today: {usage.used} / {usage.limit} ({(usage.remaining)} remaining)
        </p>
      )}

      <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setError(null);
              setFeedback("");
            }}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.id
                ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                : "border-transparent text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {activeTab === "resume" && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Upload file (PDF or DOCX)
            </label>
            <input
              type="file"
              accept=".pdf,.docx,.docm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setResumeFile(f ?? null);
                if (f) setResumeContent("");
              }}
              className="block w-full text-sm text-zinc-600 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-zinc-700 hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-300 dark:hover:file:bg-zinc-700"
            />
            {resumeFile && (
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Selected: {resumeFile.name}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Or paste your resume
            </label>
            <textarea
              rows={12}
              value={resumeContent}
              onChange={(e) => {
                setResumeContent(e.target.value);
                if (e.target.value) setResumeFile(null);
              }}
              placeholder="Paste your resume text here..."
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <button
            onClick={handleReviewResume}
            disabled={loading}
            className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? "Analyzing…" : "Get honest feedback"}
          </button>
        </div>
      )}

      {activeTab === "cover-letter" && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Upload file (PDF or DOCX)
            </label>
            <input
              type="file"
              accept=".pdf,.docx,.docm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setCoverLetterFile(f ?? null);
                if (f) setCoverLetterContent("");
              }}
              className="block w-full text-sm text-zinc-600 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-zinc-700 hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-300 dark:hover:file:bg-zinc-700"
            />
            {coverLetterFile && (
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Selected: {coverLetterFile.name}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Or paste your cover letter
            </label>
            <textarea
              rows={12}
              value={coverLetterContent}
              onChange={(e) => {
                setCoverLetterContent(e.target.value);
                if (e.target.value) setCoverLetterFile(null);
              }}
              placeholder="Paste your cover letter here..."
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <button
            onClick={handleReviewCoverLetter}
            disabled={loading}
            className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? "Analyzing…" : "Get honest feedback"}
          </button>
        </div>
      )}

      {activeTab === "application" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Company
              </label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company name"
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Position
              </label>
              <input
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Job title"
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Notes (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any context about the application..."
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Resume excerpt (optional)
            </label>
            <textarea
              rows={4}
              value={appResumeContent}
              onChange={(e) => setAppResumeContent(e.target.value)}
              placeholder="Relevant resume section..."
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Cover letter excerpt (optional)
            </label>
            <textarea
              rows={4}
              value={appCoverLetterContent}
              onChange={(e) => setAppCoverLetterContent(e.target.value)}
              placeholder="Relevant cover letter section..."
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <button
            onClick={handleApplicationFeedback}
            disabled={loading}
            className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? "Analyzing…" : "Get honest feedback"}
          </button>
        </div>
      )}

      {feedback && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            AI Feedback
          </h2>
          <div className="prose prose-sm max-w-none text-zinc-900 dark:prose-invert dark:text-zinc-100 prose-p:my-2 prose-ul:my-2 prose-li:my-0">
            <ReactMarkdown>{feedback}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
