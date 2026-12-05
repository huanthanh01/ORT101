# Campus Event Hub

A full-stack web application for university students and club organizers to discover, create, edit, and manage campus events.

- Product Requirements Document: [docs/PRD.md](./docs/PRD.md)
- Problem Statement: [docs/problem-statement.md](./docs/problem-statement.md)
- Agent Context & Rules: [CLAUDE.md](./CLAUDE.md)

## Tech Stack
- **Frontend:** React + Vite + TypeScript (`client/`)
- **Backend:** Node.js + Express + TypeScript (`server/`)
- **Database:** Prisma ORM + SQLite locally (`server/prisma/schema.prisma`)
- **Validation:** `zod`
- **Tests:** Vitest + Supertest (`server/tests/`)
- **Workspace:** npm workspaces (`client`, `server`)

## Prerequisites
- Node.js `>= 20` (tested on Node 24)
- npm `>= 10`

## Setup & Run Locally

1. **Install dependencies** (from the project root):
   ```bash
   npm install
   ```

2. **Create the local environment file** for the server:
   - macOS / Linux / Git Bash:
     ```bash
     cp .env.example server/.env
     ```
   - Windows PowerShell:
     ```powershell
     Copy-Item .env.example server/.env
     ```

3. **Run Prisma database migration** (creates `server/prisma/dev.db` and generates Prisma Client):
   ```bash
   npm --workspace=server run db:migrate
   ```

4. **Start both backend and frontend in development mode**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3000/api/events` (health check: `http://localhost:3000/api/health`)

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run Express API (`:3000`) and Vite React client (`:5173`) concurrently |
| `npm test` | Run backend API & validation tests (Vitest + Supertest) |
| `npm run lint` | Run TypeScript typecheck (`tsc --noEmit`) and ESLint on `server` and `client` |
| `npm run build` | Build production bundles for `server` and `client` |
| `npm --workspace=server run db:migrate` | Apply Prisma schema migrations to local SQLite DB |
| `npm --workspace=server run db:generate` | Regenerate Prisma Client |

## REST API Endpoints (US-01)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check (`{ "status": "ok" }`) |
| `GET` | `/api/events` | List events sorted by `startTime` ascending (optional `?category=&q=`) |
| `GET` | `/api/events/:id` | Get a single event by ID |
| `POST` | `/api/events` | Create a new event (`201 Created`) |
| `PUT` | `/api/events/:id` | Update an existing event (`200 OK`) |
| `DELETE` | `/api/events/:id` | Delete an event (`204 No Content`) |

Validation errors return HTTP `400` with `{ "error": "<message>" }`. Missing records return HTTP `404` with `{ "error": "Event not found" }`.
