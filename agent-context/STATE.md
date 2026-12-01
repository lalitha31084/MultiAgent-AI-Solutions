# Project State

- **Last Updated:** 2026-12-01 (by Mohan / Antigravity)
- **Active Branch:** `main` (all development happens directly on `main`)
- **Current Phase:** Phase 0 — Project Initialization / Pre-Implementation
- **LLM Policy:** Cloud-based LLMs only (no local LLMs / no Ollama)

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

---

## In Progress
- None currently active.

---

## Pending Work (Prioritized Backlog)

### Immediate / Foundation
1. **Confirm Team Role Assignments:** Map Lalitha, Harshitha, Prasad, and Mohan to the 4 functional roles in `STATE.md`.
2. **Initialize Repository Scaffolding on `main`:** Set up `.gitignore`, `.env.example`, `backend/` (Node.js + TypeScript + Prisma + Neon), `frontend/` (Next.js 14 + Tailwind + shadcn/ui), `benchmarking/` (Python), and `tests/`.
3. **Lock Cross-Team API & SSE Contracts:** Finalize request/response JSON schemas for `POST /api/sessions`, `GET /api/sessions/:id/stream` (SSE), `GET /api/sessions/:id`, and `GET /api/benchmarks` so frontend and backend can develop in parallel using mock events.

### Core Backend & AI Engine
4. **Unified Cloud LLM Gateway (`LLMService`):** Implement cloud provider integration (`LLM_MODE=cloud`: Google Gemini API `gemini-2.5-flash` / `gemini-2.5-flash-lite`, Groq `llama-3.3-70b-versatile`, OpenRouter) with automatic HTTP 429 fallback switching (cloud-only; no local LLM mode).
5. **Caching, Queuing & Persistence:** Configure Redis hash-based response caching/replay, BullMQ rate-limited queues (`10` req/min, exponential backoff), and Neon Serverless PostgreSQL + Prisma schema.
6. **4-Agent Orchestrator & Pipeline:** Implement the 7-phase execution pipeline across Solution Architect, Feasibility & Critic, Adversarial Red-Team, and Verification & Judge agents.
7. **Deterministic Scoring & Constraints:** Implement TypeScript Survival Score calculation, Constraint Injection Engine, context-pruning logic, and formal selective abstention gate.

### Frontend & Benchmarking
8. **Next.js 14 Arena & Dashboard:** Build Problem Submission, Live Arena Dashboard (SSE stream), Pipeline Inspector, Round-Diff Viewer, and Session History/Replay Viewer.
9. **Analytics & Simulator:** Integrate Chart.js and Plotly WebGL (Architectural Radar, CEDR vs. FRR, Accuracy vs. Token Cost, Vulnerability Doughnut, 3D Trajectory, Survival Score Breakdown, What-If Simulator).
10. **Python Benchmarking & Integration Tests:** Benchmark against Single LLM CoT and Standard Debate on MATH, GSM8K, ProcessBench, and MADBench subsets; run end-to-end integration and stress tests.
