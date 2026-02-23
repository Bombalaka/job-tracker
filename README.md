# Job Application Tracker

A full-stack web app to track job applications, view progress by status, and get AI-powered feedback on resumes and cover letters via Google Gemini.

---

## How I Built It

### Architecture

The app follows **Clean Architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend (Next.js 16)                                      │
│  Dashboard, CRUD UI, AI Assistant, status tracking         │
└─────────────────────────┬───────────────────────────────────┘
                          │ REST API
┌─────────────────────────▼───────────────────────────────────┐
│  Backend (ASP.NET Core 9)                                   │
│  Minimal API, CORS, OpenAPI                                 │
├─────────────────────────────────────────────────────────────┤
│  Application Layer  │  Interfaces, DTOs, use cases          │
│  Infrastructure     │  EF Core, PostgreSQL, Gemini AI        │
│  Domain             │  Entities, enums (no dependencies)   │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│  PostgreSQL (Docker)                                        │
└─────────────────────────────────────────────────────────────┘
```

- **Domain:** `JobApplication` entity, `ApplicationStatus` enum — pure business logic
- **Application:** `IJobApplicationRepository`, `IAiReviewService` — interfaces only
- **Infrastructure:** EF Core + Npgsql, `JobApplicationRepository`, `GeminiAiReviewService`
- **API:** Minimal API endpoints, request validation, migrations on startup

### Development Flow

1. **Backend first:** Domain → Application interfaces → Infrastructure → API endpoints
2. **Frontend:** Next.js with TypeScript, Tailwind, API client, AI Assistant UI
3. **Dev experience:** Single `npm run dev` (postgres + backend + frontend via concurrently)
4. **Deployment-ready:** Docker Compose for full-stack, workspaces for local dev

---

## Agentic AI & Code Generation

**This entire codebase was generated with AI assistance** (Cursor / Composer). The development process was:

- **Iterative prompting:** Describing features, architecture, and fixes in natural language
- **AI-generated code:** Backend (C#), frontend (React/Next.js), Docker, configs
- **Human oversight:** Reviewing outputs, fixing edge cases (e.g. PostgreSQL UTC for `DateTime`), testing
- **Incremental refinement:** Adding Docker, dev scripts, README, and deployment setup through conversation

The project demonstrates using AI as a development partner: specifying intent, validating generated code, and integrating it into a coherent full-stack application.

---

## Features

- **CRUD** for job applications (company, position, status, date, notes)
- **Status tracking** with filter and progress view (Applied, Interviewing, Offered, Rejected)
- **AI feedback** via Gemini: resume review, cover letter review, application feedback (sassy tone)
- **Rate limiting** for AI (configurable daily limit)
- **Docker** for one-command run (postgres + backend + frontend)
- **Local dev** with hot reload and single `npm run dev`

---

## Tech Stack

| Layer      | Technologies                          |
|-----------|----------------------------------------|
| Frontend  | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Backend   | ASP.NET Core 9, C#, Minimal API       |
| Data      | PostgreSQL, Entity Framework Core     |
| AI        | Google Gemini API (Google.GenAI SDK)  |
| DevOps    | Docker, Docker Compose, npm workspaces |

---

## Quick Start (Docker)

**Prerequisites:** Docker, [Gemini API key](https://aistudio.google.com/)

```bash
git clone https://github.com/YOUR_USERNAME/job-tracker.git
cd job-tracker

copy .env.example .env
# Edit .env: GOOGLE_API_KEY=your_key

docker compose up --build
```

Open http://localhost:3000

---

## Local Development

**Prerequisites:** .NET 9, Node.js 18+, Docker (for Postgres)

```bash
npm install

# API key: copy backend/JobTracker.API/.env.example to backend/JobTracker.API/.env

npm run dev
```

Open http://localhost:3000 and http://localhost:5000

---

## Project Structure

```
job-tracker/
├── backend/
│   ├── JobTracker.Domain/        # Entities, enums
│   ├── JobTracker.Application/   # Interfaces
│   ├── JobTracker.Infrastructure/# EF Core, Gemini, repositories
│   └── JobTracker.API/           # Minimal API
├── frontend/                     # Next.js app
├── docker-compose.yml
└── package.json                  # Root scripts, workspaces
```

---

## License

MIT
