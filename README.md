# Job Application Tracker

Track job applications, view progress, and get AI feedback on resumes and cover letters (Google Gemini).

## Quick Start (Docker) — for testing / sharing

**Prerequisites:** Docker, [Gemini API key](https://aistudio.google.com/)

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/job-tracker.git
cd job-tracker

# 2. Add your API key
copy .env.example .env
# Edit .env and replace PASTE_YOUR_KEY_HERE with your key

# 3. Run
docker compose up --build
```

Open http://localhost:3000

---

## Local Development

**Prerequisites:** .NET 9, Node.js 18+, Docker (for Postgres)

```bash
# 1. Install
npm install

# 2. API key: copy backend/JobTracker.API/.env.example to backend/JobTracker.API/.env

# 3. Run (one terminal)
npm run dev
```

Open http://localhost:3000 and http://localhost:5000

---

## Tech Stack

- **Backend:** ASP.NET Core 9, PostgreSQL, EF Core
- **Frontend:** Next.js 16, TypeScript, Tailwind
- **AI:** Google Gemini

## License

MIT
