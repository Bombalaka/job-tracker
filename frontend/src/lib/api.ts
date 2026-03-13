const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function fetchApi<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    let msg = text || `HTTP ${res.status}`;
    try {
      const json = JSON.parse(text) as { error?: string };
      if (json.error) msg = json.error;
    } catch {
      // not JSON, use text
    }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getApplications: (status?: string) =>
    fetchApi<import("@/types/application").JobApplication[]>(
      status ? `/api/applications?status=${status}` : "/api/applications"
    ),

  getApplication: (id: string) =>
    fetchApi<import("@/types/application").JobApplication>(
      `/api/applications/${id}`
    ),

  createApplication: (data: import("@/types/application").CreateApplicationRequest) =>
    fetchApi<import("@/types/application").JobApplication>("/api/applications", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateApplication: (
    id: string,
    data: import("@/types/application").UpdateApplicationRequest
  ) =>
    fetchApi<import("@/types/application").JobApplication>(
      `/api/applications/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    ),

  updateStatus: (id: string, status: string) =>
    fetchApi<import("@/types/application").JobApplication>(
      `/api/applications/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    ),

  deleteApplication: (id: string) =>
    fetchApi<void>(`/api/applications/${id}`, { method: "DELETE" }),

  // AI endpoints
  reviewResume: (content: string) =>
    fetchApi<{ feedback: string }>("/api/ai/review-resume", {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  reviewCoverLetter: (content: string) =>
    fetchApi<{ feedback: string }>("/api/ai/review-cover-letter", {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  extractFileText: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/api/ai/extract-file-text`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      let msg = text || `HTTP ${res.status}`;
      try {
        const json = JSON.parse(text) as { error?: string };
        if (json.error) msg = json.error;
      } catch {
        // not JSON
      }
      throw new Error(msg);
    }
    return res.json() as Promise<{ text: string }>;
  },

  reviewResumeFile: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/api/ai/review-resume-file`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      let msg = text || `HTTP ${res.status}`;
      try {
        const json = JSON.parse(text) as { error?: string };
        if (json.error) msg = json.error;
      } catch {
        // not JSON
      }
      throw new Error(msg);
    }
    return res.json() as Promise<{ feedback: string }>;
  },

  reviewCoverLetterFile: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/api/ai/review-cover-letter-file`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      let msg = text || `HTTP ${res.status}`;
      try {
        const json = JSON.parse(text) as { error?: string };
        if (json.error) msg = json.error;
      } catch {
        // not JSON
      }
      throw new Error(msg);
    }
    return res.json() as Promise<{ feedback: string }>;
  },

  getAiUsage: () =>
    fetchApi<{ used: number; limit: number; remaining: number }>("/api/ai/usage"),

  getApplicationFeedback: (data: {
    companyName: string;
    position: string;
    notes?: string | null;
    resumeContent?: string | null;
    coverLetterContent?: string | null;
  }) =>
    fetchApi<{ feedback: string }>("/api/ai/application-feedback", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
