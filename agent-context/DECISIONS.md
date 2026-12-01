# Architectural & Process Decisions Log

Append-only log of decisions binding across all 4 team members and their AI agents. Add new entries at the bottom using `DEC-NNN`.

---

## DEC-001: Cloud-Based LLMs Only (No Local LLMs)
- **Date:** 2026-12-01
- **Decided By:** Team Constraint (recorded by Mohan)
- **Status:** Active (Supersedes `Readme.md` §§ 2, 5, 6.2, 7, 9, 11 where Ollama / `LLM_MODE=local` is mentioned)
- **Decision:** Do not use, install, configure, or suggest any local LLMs (e.g., Ollama, `llama3.1:8b`, `qwen2.5:7b`). All inference and development must use cloud-based LLM APIs (e.g., Google Gemini API, Groq, OpenRouter), paired with Redis caching and mock/replay fixtures for low-cost development.
- **Rationale:** Explicit team constraint to standardize around cloud-hosted models and avoid local model hardware/runtime dependencies.

## DEC-002: Direct `main`-Branch-Only Workflow
- **Date:** 2026-12-01
- **Decided By:** Team Constraint (recorded by Mohan)
- **Status:** Active (Supersedes `Readme.md` § 13 multi-branch strategy)
- **Decision:** Make all changes directly on the `main` branch. Do not create feature branches or develop on separate team branches (`backend`, `ai-agents`, `frontend`, or initial remote branches `harshitha`, `mohan`, `prasad`).
- **Rationale:** Simplifies collaboration and keeps all 4 developers and their AI agents working against a single live state on `main`.

## DEC-003: Shared `agent-context/` & Per-Task `handoffs/` Sync Protocol
- **Date:** 2026-12-01
- **Decided By:** Mohan (with team requirement for 4-agent alignment)
- **Status:** Active
- **Decision:** Use a root `AGENTS.md` pointing to `agent-context/PROTOCOL.md`, with core state split across `STATE.md`, `ARCHITECTURE.md`, `DECISIONS.md`, and individual per-task files in `agent-context/handoffs/YYYY-MM-DD-<dev>-<topic>.md`.
- **Rationale:** Ensures any developer's AI agent can immediately understand project state and constraints, while per-task handoff files prevent Git merge conflicts when 4 developers commit to `main`.

## DEC-004: Consolidated 4-Agent Pipeline & Deterministic Survival Score
- **Date:** 2026-11-30
- **Decided By:** Team Specification (`Readme.md` by Lalitha)
- **Status:** Active
- **Decision:** Consolidate the original 8-agent design into 4 specialized agents (`Solution Architect`, `Feasibility & Critic`, `Adversarial Red-Team`, `Verification & Judge`) and compute the Survival Score and approval/re-debate/abstention verdict deterministically in TypeScript rather than via an extra LLM call.
- **Rationale:** Targets 50–65% reduction in API calls and token usage while preserving role separation across debate, red-teaming, step-wise verification, and selective abstention.

## DEC-005: Neon Serverless PostgreSQL + Prisma ORM
- **Date:** 2026-12-01
- **Decided By:** Team Stack Update (`ProjectStructure.md`)
- **Status:** Active
- **Decision:** Use **Neon** (Serverless PostgreSQL) with Prisma ORM for storing debate sessions, agent outputs, verified attacks, survival scores, and round histories.
- **Rationale:** Zero-ops serverless PostgreSQL persistence aligned with cloud-first deployment and easy team sharing.

## DEC-006: Server-Sent Events (SSE) Instead of WebSockets
- **Date:** 2026-12-01
- **Decided By:** Team Stack Update (`ProjectStructure.md`)
- **Status:** Active (Supersedes WebSocket `/ws/sessions/:id` in `Readme.md` § 8)
- **Decision:** Replace bidirectional WebSockets with Server-Sent Events (`GET /api/sessions/:id/stream`) for streaming real-time phase and agent updates to the Next.js frontend.
- **Rationale:** Real-time execution updates are server-to-client only; SSE reduces backend connection and deployment overhead while preserving live streaming.

## DEC-007: Individual Developer Branch Workflow (Supersedes `DEC-002`)
- **Date:** 2026-12-01
- **Decided By:** Mohan / Team Workflow Update
- **Status:** Active (Supersedes `DEC-002`)
- **Decision:** Work on assigned developer branches (e.g., `mohan`, `harshitha`, `prasad`) and integrate into `main` once verified, always confirming `git branch --show-current` before editing.
- **Rationale:** Isolates active database/backend setup on `mohan` before merging into `main`.

## DEC-008: Prisma + `@prisma/adapter-neon` (`ws`) and Database-Only 5-Table Schema
- **Date:** 2026-12-01
- **Decided By:** Mohan
- **Status:** Active
- **Decision:** Implement the Neon PostgreSQL schema in `backend/prisma/schema.prisma` with strictly the 5 core tables (`debate_sessions`, `debate_rounds`, `agent_outputs`, `verified_attacks`, `benchmark_runs` — no user/auth/login tables), and connect `backend/src/db/client.ts` to `DATABASE_URL` via `@prisma/adapter-neon` + `@neondatabase/serverless` + `ws` (keeping `DATABASE_URL_UNPOOLED` for direct DDL/migrations).
- **Rationale:** Prisma's default Rust TCP engine hit `P1001` / pool timeouts against Neon port `5432` in this network environment, whereas Neon's serverless WebSocket driver (`@neondatabase/serverless` + `ws` over `443`) and direct `psql` DDL work reliably and cleanly.
