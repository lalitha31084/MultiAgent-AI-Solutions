# System Architecture & Technical Reference

> **Status Legend:** Clearly separates what **currently exists** in the repo from what is **planned** in `Readme.md` (with `DEC-001` cloud-only and `DEC-002` `main`-only overrides applied).

---

## 1. Current Repository State (Implemented on `mohan`)

Neon PostgreSQL setup, Prisma schema, and the database client are implemented and live-verified on the `mohan` branch (no auth/login tables, no application API routes or frontend yet):

```text
MultiAgent-AI-Solutions/
├── AGENTS.md                  # Root pointer instructing all AI agents to follow agent-context/PROTOCOL.md
├── ProjectStructure.md        # Updated cloud-only architecture, Neon + SSE stack, & 4-member work division
├── Readme.md                  # Project specification, updated cloud-only & Neon DB status
├── .gitignore                 # Ignores .env, .env.local, .neon, node_modules/, dist/, etc.
├── .env.example               # Blank placeholders for Neon, Cloud LLM API keys, and Redis
├── neon.ts                    # Neon IaC config (Postgres branch policy; auth: false)
├── package.json               # Root Neon config deps + build / db:* proxy scripts
├── skills-lock.json           # Installed Neon agent skills manifest
├── backend/
│   ├── package.json           # Prisma, @prisma/client, @neondatabase/serverless, @prisma/adapter-neon, ws, dotenv, TypeScript
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma      # 5 core tables (debate_sessions, debate_rounds, agent_outputs, verified_attacks, benchmark_runs)
│   │   └── migrations/
│   │       └── 0001_init/migration.sql
│   └── src/db/
│       ├── client.ts          # Singleton PrismaClient wired to DATABASE_URL via PrismaNeon + ws
│       └── verify.ts          # Live Neon schema/constraints + write -> read -> cascade-delete check
└── agent-context/
    ├── PROTOCOL.md            # Mandatory read/update protocol for all team agents
    ├── STATE.md               # Live project status, completed work, and backlog
    ├── ARCHITECTURE.md        # This file
    ├── DECISIONS.md           # Architectural & process decision log
    └── handoffs/              # Per-task handoff records (YYYY-MM-DD-<dev>-<topic>.md)
```

### Implemented Database Schema (Neon `neondb`, branch `production`, Postgres 18)
Database-only scope (zero auth/login/session-auth tables):
1. `debate_sessions` (`id` UUID PK, `problem_statement`, `status` `SessionStatus`, `final_verdict`, `final_survival_score`, `total_rounds`, `created_at`, `updated_at`)
2. `debate_rounds` (`id` UUID PK, `session_id` FK cascade, `round_number`, `injected_constraints` JSONB `[]`, `survival_score`, `verdict`, `created_at`; unique `(session_id, round_number)`)
3. `agent_outputs` (`id` UUID PK, `round_id` FK cascade, `agent_role` `AgentRole`, `model_provider`, `model_name`, `output_json` JSONB, `tokens_used`, `cached`, `created_at`; unique `(round_id, agent_role)`)
4. `verified_attacks` (`id` UUID PK, `round_id` FK cascade, `agent_output_id` FK cascade, `attack_code`, `category`, `severity` `AttackSeverity`, `description`, `is_valid`, `step_reasoning`, `penalty_applied`, `created_at`)
5. `benchmark_runs` (`id` UUID PK, `dataset_name`, `method_name`, `cedr`, `frr`, `refusal_precision`, `accuracy`, `avg_tokens`, `metadata` JSONB, `created_at`)

---

## 2. Planned System Architecture

### Core Concept
A **Multi-Agent Adversarial Problem-Solving System** consolidating an original 8-agent design into **4 specialized AI agents** orchestrated by a Node.js + TypeScript backend, plus deterministic scoring and formal selective abstention.

### The 4 Core Agents (Structured JSON Outputs)
1. **Solution Architect Agent** *(merges Problem Analyzer, Research, Engineer; Temp `0.6–0.7`, max `800` tokens)*
   - Decomposes problem, identifies constraints, selects methodology, proposes technical architecture.
   - Output fields: `subproblems`, `constraints`, `methodology`, `architecture_proposal`.
2. **Feasibility & Critic Agent** *(merges Analyst, Critic; Temp `0.5`, max `500` tokens)*
   - Evaluates technical feasibility, cost/scalability, logical contradictions, hidden assumptions, and trade-offs.
   - Output fields: `risk_matrix`, `feasibility_score`, `logical_flaws`, `counterarguments`.
3. **Adversarial Red-Team Agent** *(Temp `0.7–0.8`, max `500` tokens)*
   - Attacks the leading candidate solution for edge cases, class imbalance/data leakage, security vulnerabilities, and scalability weaknesses.
   - Output fields: `attack_vectors` (`[{ category, description, severity, impact }]`).
4. **Verification & Judge Agent** *(merges Judge, Verification; Temp `0.1`, max `400` tokens)*
   - Independently scores correctness, feasibility, and security; verifies Red-Team attacks step-wise and filters false positives.
   - Output fields: `criteria_scores`, `verified_attacks` (`[{ attack_id, valid, step_reasoning }]`).

### 7-Phase Execution Pipeline
1. Problem Decomposition
2. Solution Proposal Generation
3. Feasibility Analysis and Criticism
4. Adversarial Red-Teaming
5. Step-Wise Verification and Judging
6. Re-Debate or Early Exit
7. Final Approval or Formal Abstention

### Deterministic Survival Score & Decision Rules (TypeScript)
```text
S(y*) = (0.30 × TechnicalCorrectness) + (0.40 × FeasibilityScalability) + (0.30 × SecurityRobustness) - VerifiedAttackPenalty
```
- `S(y*) >= 75` and `0` valid critical attacks → **SOLUTION APPROVED**
- Otherwise, if current round `< 2` (max 2 re-debate rounds) → **RE-DEBATE** (verified Red-Team attacks injected as mandatory negative constraints)
- If max rounds exhausted without passing → **STATUS: NO RELIABLE SOLUTION FOUND** (formal selective abstention)

---

## 3. Planned Technology Stack (Cloud-Only Override Applied)

| Layer | Technologies |
|---|---|
| Frontend | Next.js 14, React, Tailwind CSS, shadcn/ui, Framer Motion |
| Analytics & Charts | Chart.js, Plotly WebGL |
| Backend & Orchestrator | Node.js, TypeScript (custom execution graph) |
| Cloud LLM Providers | Google Gemini API (`gemini-2.5-flash`, `gemini-2.5-flash-lite`), Groq (`llama-3.3-70b-versatile`), OpenRouter *(cloud-only `LLM_MODE=cloud` per `DEC-001`; no Ollama/local LLMs)* |
| Queue & Rate Limiting | Redis, BullMQ (`limiter: { max: 10, duration: 60000 }`, exponential backoff `attempts: 3, delay: 5000`) |
| Database & ORM | **Neon** (Serverless PostgreSQL), Prisma ORM |
| Realtime & API | REST API, **Server-Sent Events (SSE)** |
| Benchmarking | Python (comparing Single LLM CoT, Standard Debate, and 4-Agent System on MATH, GSM8K, ProcessBench, MADBench subsets) |

### Quota Conservation Layers (Cloud-Only)
1. Unified TypeScript `LLMService` with primary + fallback cloud provider keys (auto-switch on HTTP 429).
2. Redis hash-based response caching (`hash(agent_role, problem, constraints, round)`) and zero-API-call replay mode.
3. BullMQ request queuing with rate limiting and exponential backoff retries.
4. Deterministic Survival Score computation in TypeScript (no LLM call).
5. Token budgeting via pruned structured JSON summaries instead of full raw transcripts.

---

## 4. Planned Directory Structure (Target)

```text
MultiAgent-AI-Solutions/
├── AGENTS.md
├── agent-context/
├── frontend/          # app/, components/, dashboard/, analytics/, public/
├── backend/           # src/{agents,orchestrator,services,queues,cache,api,websocket}/, prisma/
├── benchmarking/      # datasets/, scripts/, results/, metrics/
├── documentation/     # architecture/, research-papers/, api-contracts/, project-report/
├── tests/             # integration/, stress/, evaluation/
└── Readme.md
```

---

## 5. Planned API & SSE Contracts (per `ProjectStructure.md`)

| Interface | Endpoint | Purpose |
|---|---|---|
| REST | `POST /api/sessions` | Start a new problem-solving session (`{ sessionId, status }`) |
| SSE | `GET /api/sessions/:id/stream` | Stream real-time phase and agent updates |
| REST | `GET /api/sessions/:id` | Retrieve session transcript, verified attacks, and final outcome from Neon PostgreSQL |
| REST | `GET /api/benchmarks` | Retrieve empirical metrics JSON for Chart.js / Plotly visualizations |

**Planned SSE Event Payload Fields:**
`round`, `phase`, `agent`, `outputJson`, `survivalScore`, `verdict`, `cached`

---

## 6. Build, Test, and Run Commands

From project root (with `.env.local` populated via `npx neon@latest deploy` or `npx neon@latest env pull`):

```bash
npm run db:generate   # Generate Prisma Client into backend/node_modules/@prisma/client
npm run db:push       # Push Prisma schema to Neon using DATABASE_URL_UNPOOLED (or apply migration.sql via psql)
npm run build         # Compile backend TypeScript (backend/tsconfig.json -> backend/dist)
npm run db:verify     # Run live Neon Postgres health, schema/constraint, and write->read->cascade-delete test
```

> **Note on Neon Connectivity:** `backend/src/db/client.ts` uses `@prisma/adapter-neon` with `@neondatabase/serverless` and `ws` over WebSocket (port `443`) wired to `DATABASE_URL`. Direct schema migrations (`DATABASE_URL_UNPOOLED`) can also be applied via `psql "$DATABASE_URL_UNPOOLED" -v ON_ERROR_STOP=1 -f backend/prisma/migrations/0001_init/migration.sql`.
