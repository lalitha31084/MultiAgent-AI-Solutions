# Project State

- **Last Updated:** 2026-12-01 (by Mohan / Antigravity)
- **Active Branch:** `mohan` (developer branch for Mohan's Neon PostgreSQL setup; `main` holds shared baseline)
- **Current Phase:** Phase 1 — Foundation & Neon PostgreSQL Database Setup (Verified)
- **LLM Policy:** Cloud-based LLMs only (no local LLMs / no Ollama)
- **Auth Scope:** Database-only scope — no user login, signup, auth tables, or session/password flows

---

## Team Roster
- **Members (4):** Lalitha, Harshitha, Prasad, Mohan
- **Planned Functional Roles (from `Readme.md`, name-to-role mapping still TBD):**
  - Role 1: Orchestrator, Queue & API Optimization Lead
  - Role 2: Adversarial Prompting, Verification & Benchmarking Lead
  - Role 3: Frontend Arena & Real-Time Streaming Lead
  - Role 4: Analytics, Integration Testing & Thesis Documentation Lead

---

## Completed Work
- **[2026-11-30 | Lalitha]** Added initial comprehensive project specification, architecture plan, API contracts, and 5-week roadmap in `Readme.md` (commit `33ac175`).
- **[2026-12-01 | Mohan]** Created shared multi-agent synchronization structure (`AGENTS.md` and `agent-context/` with `PROTOCOL.md`, `STATE.md`, `ARCHITECTURE.md`, `DECISIONS.md`, and `handoffs/`).
- **[2026-12-01 | Mohan]** Added `ProjectStructure.md` defining the updated cloud-only LLM stack (`LLM_MODE=cloud`), Neon Serverless PostgreSQL + Prisma ORM, and SSE (`GET /api/sessions/:id/stream`) transport, and synced `agent-context/`.
- **[2026-12-01 | Mohan]** Provisioned & verified Neon PostgreSQL on `mohan` branch: configured `neon.ts`, `.gitignore`, `.env.example`, `backend/` TypeScript + Prisma schema (`debate_sessions`, `debate_rounds`, `agent_outputs`, `verified_attacks`, `benchmark_runs` — no auth tables), SQL migration `0001_init`, `@prisma/adapter-neon` (`@neondatabase/serverless` + `ws`) client in `backend/src/db/client.ts`, and passed `npm run build` + live `npm run db:verify` (write -> read -> cascade delete).

---

## In Progress
- None currently active.

---

## Pending Work (Prioritized Backlog)

### Immediate / Foundation
1. **Confirm Team Role Assignments:** Map Lalitha, Harshitha, Prasad, and Mohan to the 4 functional roles in `STATE.md`.
2. **Complete Remaining Repository Scaffolding:** Set up `frontend/` (Next.js 14 + Tailwind + shadcn/ui), `benchmarking/` (Python), `tests/`, and remaining `backend/` modules (`agents/`, `orchestrator/`, `services/`, `queues/`, `cache/`, `api/`). *(Note: `.gitignore`, `.env.example`, `neon.ts`, root `package.json`, and `backend/` Prisma + Neon DB client are done on `mohan`.)*
3. **Lock Cross-Team API & SSE Contracts:** Finalize request/response JSON schemas for `POST /api/sessions`, `GET /api/sessions/:id/stream` (SSE), `GET /api/sessions/:id`, and `GET /api/benchmarks` so frontend and backend can develop in parallel using mock events.

### Core Backend & AI Engine
4. **Unified Cloud LLM Gateway (`LLMService`):** Implement cloud provider integration (`LLM_MODE=cloud`: Google Gemini API `gemini-2.5-flash` / `gemini-2.5-flash-lite`, Groq `llama-3.3-70b-versatile`, OpenRouter) with automatic HTTP 429 fallback switching (cloud-only; no local LLM mode).
5. **Caching & Queuing:** Configure Redis hash-based response caching/replay and BullMQ rate-limited queues (`10` req/min, exponential backoff). *(Neon Serverless PostgreSQL + Prisma 5-table schema is already provisioned and verified on `mohan`.)*
6. **4-Agent Orchestrator & Pipeline:** Implement the 7-phase execution pipeline across Solution Architect, Feasibility & Critic, Adversarial Red-Team, and Verification & Judge agents.
7. **Deterministic Scoring & Constraints:** Implement TypeScript Survival Score calculation, Constraint Injection Engine, context-pruning logic, and formal selective abstention gate.

### Frontend & Benchmarking
8. **Next.js 14 Arena & Dashboard:** Build Problem Submission, Live Arena Dashboard (SSE stream), Pipeline Inspector, Round-Diff Viewer, and Session History/Replay Viewer.
9. **Analytics & Simulator:** Integrate Chart.js and Plotly WebGL (Architectural Radar, CEDR vs. FRR, Accuracy vs. Token Cost, Vulnerability Doughnut, 3D Trajectory, Survival Score Breakdown, What-If Simulator).
10. **Python Benchmarking & Integration Tests:** Benchmark against Single LLM CoT and Standard Debate on MATH, GSM8K, ProcessBench, and MADBench subsets; run end-to-end integration and stress tests.
